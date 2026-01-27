import { ForumResponseBusinessLogic } from '../../BusinessLogic/Forum/ForumResponseBusinessLogic.js';

export class ForumResponseController {
  constructor({ db }) {
    this.forumResponseBL = new ForumResponseBusinessLogic({
      ForumResponseModel: db.ForumResponse,
      ForumPostModel: db.ForumPost,
      UserModel: db.User,
      PostAttachmentModel: db.PostAttachment,
      PostLikeModel: db.PostLike,
      sequelize: db.sequelize
    });
    this.db = db;
  }

  /**
   * Crear una respuesta
   * POST /api/forum/responses
   */
  createResponse = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      const result = await this.forumResponseBL.createResponse(req.body, userId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error creating response:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al crear la respuesta.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener respuestas de un post
   * GET /api/forum/posts/:postId/responses
   */
  getPostResponses = async (req, res) => {
    try {
      const postId = parseInt(req.params.postId);

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const filters = {
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 50,
        sortBy: req.query.sortBy || 'createdAt',
        sortOrder: req.query.sortOrder || 'ASC',
        includeReplies: req.query.includeReplies !== 'false'
      };

      const result = await this.forumResponseBL.getPostResponses(postId, filters);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting post responses:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener las respuestas.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener una respuesta por ID
   * GET /api/forum/responses/:id
   */
  getResponseById = async (req, res) => {
    try {
      const responseId = parseInt(req.params.id);
      const currentUserId = req.user?.Id || req.user?.id || null;

      if (isNaN(responseId)) {
        return res.status(400).json({ message: 'ID de respuesta inválido.' });
      }

      const result = await this.forumResponseBL.getResponseById(responseId, currentUserId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting response:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener la respuesta.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Actualizar una respuesta
   * PUT /api/forum/responses/:id
   */
  updateResponse = async (req, res) => {
    try {
      const responseId = parseInt(req.params.id);
      const userId = req.user?.Id || req.user?.id;
      const isAdmin = req.user?.RoleId === 1;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (isNaN(responseId)) {
        return res.status(400).json({ message: 'ID de respuesta inválido.' });
      }

      const result = await this.forumResponseBL.updateResponse(responseId, req.body, userId, isAdmin);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error updating response:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al actualizar la respuesta.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Eliminar una respuesta
   * DELETE /api/forum/responses/:id
   */
  deleteResponse = async (req, res) => {
    try {
      const responseId = parseInt(req.params.id);
      const userId = req.user?.Id || req.user?.id;
      const isAdmin = req.user?.RoleId === 1;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (isNaN(responseId)) {
        return res.status(400).json({ message: 'ID de respuesta inválido.' });
      }

      const result = await this.forumResponseBL.deleteResponse(responseId, userId, isAdmin);
      return res.status(result.status).json({
        message: result.message
      });
    } catch (err) {
      console.error('Error deleting response:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al eliminar la respuesta.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Marcar respuesta como aceptada
   * POST /api/forum/responses/:id/accept
   */
  markAsAccepted = async (req, res) => {
    try {
      const responseId = parseInt(req.params.id);
      const userId = req.user?.Id || req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (isNaN(responseId)) {
        return res.status(400).json({ message: 'ID de respuesta inválido.' });
      }

      const result = await this.forumResponseBL.markAsAccepted(responseId, userId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error marking response as accepted:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al marcar la respuesta como aceptada.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Destacar/quitar destacado de una respuesta
   * POST /api/forum/responses/:id/highlight
   */
  highlightResponse = async (req, res) => {
    try {
      const responseId = parseInt(req.params.id);
      const isAdmin = req.user?.RoleId === 1;
      const isHighlighted = req.body.isHighlighted !== undefined ? req.body.isHighlighted : true;

      if (!isAdmin) {
        return res.status(403).json({ message: 'No tienes permiso para destacar respuestas.' });
      }

      if (isNaN(responseId)) {
        return res.status(400).json({ message: 'ID de respuesta inválido.' });
      }

      const result = await this.forumResponseBL.highlightResponse(responseId, isHighlighted);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error highlighting response:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al destacar la respuesta.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener respuestas de un usuario
   * GET /api/forum/users/:userId/responses
   */
  getUserResponses = async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);

      if (isNaN(userId)) {
        return res.status(400).json({ message: 'ID de usuario inválido.' });
      }

      const filters = {
        page: req.query.page ? parseInt(req.query.page) : 1,
        limit: req.query.limit ? parseInt(req.query.limit) : 20
      };

      const result = await this.forumResponseBL.getUserResponses(userId, filters);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting user responses:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener las respuestas del usuario.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };
}
