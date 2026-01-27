import { UserBookmarkBusinessLogic } from '../../BusinessLogic/Forum/UserBookmarkBusinessLogic.js';

export class UserBookmarkController {
  constructor({ db }) {
    this.userBookmarkBL = new UserBookmarkBusinessLogic({
      UserBookmarkModel: db.UserBookmark,
      ForumPostModel: db.ForumPost,
      UserModel: db.User,
      SpecialtyModel: db.Specialty,
      sequelize: db.sequelize
    });
    this.db = db;
  }

  /**
   * Agregar un bookmark
   * POST /api/forum/bookmarks
   */
  addBookmark = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      const result = await this.userBookmarkBL.addBookmark(req.body, userId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error adding bookmark:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al agregar el bookmark.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Eliminar un bookmark
   * DELETE /api/forum/bookmarks/:postId
   */
  removeBookmark = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;
      const postId = parseInt(req.params.postId);

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const result = await this.userBookmarkBL.removeBookmark(postId, userId);
      return res.status(result.status).json({
        message: result.message
      });
    } catch (err) {
      console.error('Error removing bookmark:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al eliminar el bookmark.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Actualizar un bookmark
   * PUT /api/forum/bookmarks/:postId
   */
  updateBookmark = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;
      const postId = parseInt(req.params.postId);

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const result = await this.userBookmarkBL.updateBookmark(postId, req.body, userId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error updating bookmark:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al actualizar el bookmark.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener bookmarks del usuario autenticado
   * GET /api/forum/bookmarks
   */
  getUserBookmarks = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      const filters = {
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 20,
        specialtyId: req.query.specialtyId ? parseInt(req.query.specialtyId) : undefined,
        customTag: req.query.customTag,
        sortBy: req.query.sortBy || 'createdAt',
        sortOrder: req.query.sortOrder || 'DESC'
      };

      const result = await this.userBookmarkBL.getUserBookmarks(userId, filters);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting user bookmarks:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener los bookmarks.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Verificar si el usuario tiene bookmark en un post
   * GET /api/forum/bookmarks/check/:postId
   */
  checkUserBookmark = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;
      const postId = parseInt(req.params.postId);

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const result = await this.userBookmarkBL.checkUserBookmark(userId, postId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error checking user bookmark:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al verificar el bookmark.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener tags personalizados del usuario
   * GET /api/forum/bookmarks/tags
   */
  getUserCustomTags = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      const result = await this.userBookmarkBL.getUserCustomTags(userId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting user custom tags:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener los tags personalizados.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener estadísticas de bookmarks del usuario
   * GET /api/forum/bookmarks/stats
   */
  getUserBookmarkStats = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      const result = await this.userBookmarkBL.getUserBookmarkStats(userId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting user bookmark stats:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener las estadísticas de bookmarks.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener posts más guardados (trending)
   * GET /api/forum/bookmarks/trending
   */
  getTrendingBookmarks = async (req, res) => {
    try {
      const filters = {
        specialtyId: req.query.specialtyId ? parseInt(req.query.specialtyId) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit) : 10,
        days: req.query.days ? parseInt(req.query.days) : 7
      };

      const result = await this.userBookmarkBL.getTrendingBookmarks(filters);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting trending bookmarks:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener los posts trending.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };
}
