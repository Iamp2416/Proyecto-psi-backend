import { PostLikeBusinessLogic } from '../../BusinessLogic/Forum/PostLikeBusinessLogic.js';

export class PostLikeController {
  constructor({ db }) {
    this.postLikeBL = new PostLikeBusinessLogic({
      PostLikeModel: db.PostLike,
      ForumPostModel: db.ForumPost,
      ForumResponseModel: db.ForumResponse,
      UserModel: db.User,
      sequelize: db.sequelize
    });
    this.db = db;
  }

  /**
   * Agregar un like (toggle)
   * POST /api/forum/likes
   */
  addLike = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      const result = await this.postLikeBL.addLike(req.body, userId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error adding like:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al agregar el like.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Eliminar un like
   * DELETE /api/forum/likes
   */
  removeLike = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      // Permitir parámetros desde query o body
      const payload = {
        postId: req.body.postId || req.query.postId ? parseInt(req.body.postId || req.query.postId) : undefined,
        responseId: req.body.responseId || req.query.responseId ? parseInt(req.body.responseId || req.query.responseId) : undefined
      };

      const result = await this.postLikeBL.removeLike(payload, userId);
      return res.status(result.status).json({
        message: result.message
      });
    } catch (err) {
      console.error('Error removing like:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al eliminar el like.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener likes de un post
   * GET /api/forum/posts/:postId/likes
   */
  getPostLikes = async (req, res) => {
    try {
      const postId = parseInt(req.params.postId);

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const filters = {
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 50,
        reactionType: req.query.reactionType
      };

      const result = await this.postLikeBL.getPostLikes(postId, filters);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting post likes:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener los likes del post.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener likes de una respuesta
   * GET /api/forum/responses/:responseId/likes
   */
  getResponseLikes = async (req, res) => {
    try {
      const responseId = parseInt(req.params.responseId);

      if (isNaN(responseId)) {
        return res.status(400).json({ message: 'ID de respuesta inválido.' });
      }

      const filters = {
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 50,
        reactionType: req.query.reactionType
      };

      const result = await this.postLikeBL.getResponseLikes(responseId, filters);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting response likes:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener los likes de la respuesta.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Verificar si el usuario dio like
   * GET /api/forum/likes/check
   */
  checkUserLike = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      const postId = req.query.postId ? parseInt(req.query.postId) : null;
      const responseId = req.query.responseId ? parseInt(req.query.responseId) : null;

      const result = await this.postLikeBL.checkUserLike(userId, postId, responseId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error checking user like:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al verificar el like.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener estadísticas de likes
   * GET /api/forum/likes/stats
   */
  getLikesStats = async (req, res) => {
    try {
      const postId = req.query.postId ? parseInt(req.query.postId) : null;
      const responseId = req.query.responseId ? parseInt(req.query.responseId) : null;

      const result = await this.postLikeBL.getLikesStats(postId, responseId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting likes stats:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener las estadísticas de likes.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener posts con más likes
   * GET /api/forum/likes/top-posts
   */
  getTopLikedPosts = async (req, res) => {
    try {
      const filters = {
        specialtyId: req.query.specialtyId ? parseInt(req.query.specialtyId) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit) : 10,
        days: req.query.days ? parseInt(req.query.days) : 7
      };

      const result = await this.postLikeBL.getTopLikedPosts(filters);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting top liked posts:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener los posts más populares.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };
}
