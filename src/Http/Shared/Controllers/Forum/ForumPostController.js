import { ForumPostBusinessLogic } from '../../BusinessLogic/Forum/ForumPostBusinessLogic.js';

export class ForumPostController {
  constructor({ db }) {
    this.forumPostBL = new ForumPostBusinessLogic({
      ForumPostModel: db.ForumPost,
      UserModel: db.User,
      SpecialtyModel: db.Specialty,
      ForumResponseModel: db.ForumResponse,
      PostAttachmentModel: db.PostAttachment,
      PostLikeModel: db.PostLike,
      UserBookmarkModel: db.UserBookmark,
      sequelize: db.sequelize
    });
    this.db = db;
  }

  /**
   * Crear un nuevo post
   * POST /api/forum/posts
   */
  createPost = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      const result = await this.forumPostBL.createPost(req.body, userId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error creating post:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al crear el post.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener un post por ID
   * GET /api/forum/posts/:id
   */
  getPostById = async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const currentUserId = req.user?.Id || req.user?.id || null;

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const result = await this.forumPostBL.getPostById(postId, currentUserId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting post:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener el post.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Listar posts con filtros
   * GET /api/forum/posts
   */
  listPosts = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id || null;

      const filters = {
        specialtyId: req.query.specialtyId ? parseInt(req.query.specialtyId) : undefined,
        postType: req.query.postType,
        status: req.query.status,
        isUrgent: req.query.isUrgent === 'true' ? true : req.query.isUrgent === 'false' ? false : undefined,
        tags: req.query.tags ? (Array.isArray(req.query.tags) ? req.query.tags : [req.query.tags]) : undefined,
        search: req.query.search,
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 20,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder || 'DESC'
      };

      const result = await this.forumPostBL.listPosts(filters, userId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error listing posts:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al listar los posts.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  toggleBookmark = async (req, res) => {
  try {
    
    const postId = parseInt(req.params.id);
    const userId = req.user?.Id || req.user?.id;

    if (!userId) {
      return res.status(401).json({ 
        ok: false,
        message: 'Usuario no autenticado.' 
      });
    }

    if (isNaN(postId)) {
      return res.status(400).json({ 
        ok: false,
        message: 'ID de post inválido.' 
      });
    }

    const result = await this.forumPostBL.toggleBookmark(postId, userId);
    
    return res.status(result.status).json({
      ok: result.ok,
      message: result.message,
      data: result.data ?? null
    });
  } catch (err) {
    console.error('Error toggle bookmark:', err);
    return res.status(500).json({
      ok: false,
      message: 'Error al actualizar bookmark.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

  /**
   * Actualizar un post
   * PUT /api/forum/posts/:id
   */
  updatePost = async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const userId = req.user?.Id || req.user?.id;
      const isAdmin = req.user?.RoleId === 1; // Asumiendo que RoleId 1 es admin

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const result = await this.forumPostBL.updatePost(postId, req.body, userId, isAdmin);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error updating post:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al actualizar el post.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Eliminar un post
   * DELETE /api/forum/posts/:id
   */
  deletePost = async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const userId = req.user?.Id || req.user?.id;
      const isAdmin = req.user?.RoleId === 1;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const result = await this.forumPostBL.deletePost(postId, userId, isAdmin);
      return res.status(result.status).json({
        message: result.message
      });
    } catch (err) {
      console.error('Error deleting post:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al eliminar el post.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Marcar post como urgente
   * POST /api/forum/posts/:id/urgent
   */
  markAsUrgent = async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const adminId = req.user?.Id || req.user?.id;
      const isAdmin = req.user?.RoleId === 1;

      if (!adminId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (!isAdmin) {
        return res.status(403).json({ message: 'No tienes permiso para marcar posts como urgentes.' });
      }

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const result = await this.forumPostBL.markAsUrgent(postId, adminId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error marking post as urgent:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al marcar el post como urgente.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Quitar marca de urgente
   * DELETE /api/forum/posts/:id/urgent
   */
  unmarkAsUrgent = async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const isAdmin = req.user?.RoleId === 1;

      if (!isAdmin) {
        return res.status(403).json({ message: 'No tienes permiso para quitar la marca de urgente.' });
      }

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const result = await this.forumPostBL.unmarkAsUrgent(postId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error unmarking post as urgent:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al quitar la marca de urgente.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Cerrar un post
   * POST /api/forum/posts/:id/close
   */
  closePost = async (req, res) => {
    try {
      const postId = parseInt(req.params.id);
      const userId = req.user?.Id || req.user?.id;
      const isAdmin = req.user?.RoleId === 1;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const result = await this.forumPostBL.closePost(postId, userId, isAdmin);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error closing post:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al cerrar el post.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener posts de un usuario
   * GET /api/forum/users/:userId/posts
   */
  getUserPosts = async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);

      if (isNaN(userId)) {
        return res.status(400).json({ message: 'ID de usuario inválido.' });
      }

      const filters = {
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 20,
        status: req.query.status
      };

      const result = await this.forumPostBL.getUserPosts(userId, filters);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting user posts:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener los posts del usuario.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener posts urgentes
   * GET /api/forum/posts/urgent
   */
  getUrgentPosts = async (req, res) => {
    try {
      const filters = {
        specialtyId: req.query.specialtyId ? parseInt(req.query.specialtyId) : undefined,
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 20
      };

      const result = await this.forumPostBL.getUrgentPosts(filters);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting urgent posts:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener los posts urgentes.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };
}
