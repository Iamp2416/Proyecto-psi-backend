import { PostAttachmentBusinessLogic } from '../../BusinessLogic/Forum/PostAttachmentBusinessLogic.js';

export class PostAttachmentController {
  constructor({ db }) {
    this.postAttachmentBL = new PostAttachmentBusinessLogic({
      PostAttachmentModel: db.PostAttachment,
      ForumPostModel: db.ForumPost,
      ForumResponseModel: db.ForumResponse,
      UserModel: db.User,
      sequelize: db.sequelize
    });
    this.db = db;
  }

  /**
   * Agregar un archivo adjunto
   * POST /api/forum/attachments
   *
   * Nota: Este endpoint espera que el archivo ya haya sido subido
   * mediante un middleware de upload (ej: multer) que procesa el archivo
   * y añade la información a req.file o req.body
   */
  addAttachment = async (req, res) => {
    try {
      const userId = req.user?.Id || req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      // Si viene de un middleware de upload, el archivo estará en req.file
      const payload = {
        postId: req.body.postId ? parseInt(req.body.postId) : undefined,
        responseId: req.body.responseId ? parseInt(req.body.responseId) : undefined,
        fileName: req.file?.originalname || req.body.fileName,
        filePath: req.file?.path || req.body.filePath,
        fileType: req.file?.mimetype || req.body.fileType,
        fileSize: req.file?.size || req.body.fileSize,
        imageWidth: req.body.imageWidth ? parseInt(req.body.imageWidth) : null,
        imageHeight: req.body.imageHeight ? parseInt(req.body.imageHeight) : null,
        thumbnailPath: req.body.thumbnailPath || null,
        displayOrder: req.body.displayOrder ? parseInt(req.body.displayOrder) : 0
      };

      if (!payload.fileName || !payload.filePath) {
        return res.status(400).json({ message: 'Información del archivo incompleta.' });
      }

      const result = await this.postAttachmentBL.addAttachment(payload, userId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error adding attachment:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al agregar el archivo adjunto.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener adjuntos de un post
   * GET /api/forum/posts/:postId/attachments
   */
  getPostAttachments = async (req, res) => {
    try {
      const postId = parseInt(req.params.postId);

      if (isNaN(postId)) {
        return res.status(400).json({ message: 'ID de post inválido.' });
      }

      const result = await this.postAttachmentBL.getPostAttachments(postId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting post attachments:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener los adjuntos del post.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener adjuntos de una respuesta
   * GET /api/forum/responses/:responseId/attachments
   */
  getResponseAttachments = async (req, res) => {
    try {
      const responseId = parseInt(req.params.responseId);

      if (isNaN(responseId)) {
        return res.status(400).json({ message: 'ID de respuesta inválido.' });
      }

      const result = await this.postAttachmentBL.getResponseAttachments(responseId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting response attachments:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener los adjuntos de la respuesta.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener un adjunto por ID
   * GET /api/forum/attachments/:id
   */
  getAttachmentById = async (req, res) => {
    try {
      const attachmentId = parseInt(req.params.id);

      if (isNaN(attachmentId)) {
        return res.status(400).json({ message: 'ID de adjunto inválido.' });
      }

      const result = await this.postAttachmentBL.getAttachmentById(attachmentId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting attachment:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener el adjunto.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Actualizar orden de visualización
   * PATCH /api/forum/attachments/:id/order
   */
  updateDisplayOrder = async (req, res) => {
    try {
      const attachmentId = parseInt(req.params.id);
      const userId = req.user?.Id || req.user?.id;
      const displayOrder = parseInt(req.body.displayOrder);

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (isNaN(attachmentId)) {
        return res.status(400).json({ message: 'ID de adjunto inválido.' });
      }

      if (isNaN(displayOrder)) {
        return res.status(400).json({ message: 'Orden de visualización inválido.' });
      }

      const result = await this.postAttachmentBL.updateDisplayOrder(attachmentId, displayOrder, userId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error updating display order:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al actualizar el orden.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Eliminar un adjunto
   * DELETE /api/forum/attachments/:id
   */
  deleteAttachment = async (req, res) => {
    try {
      const attachmentId = parseInt(req.params.id);
      const userId = req.user?.Id || req.user?.id;
      const isAdmin = req.user?.RoleId === 1;

      if (!userId) {
        return res.status(401).json({ message: 'Usuario no autenticado.' });
      }

      if (isNaN(attachmentId)) {
        return res.status(400).json({ message: 'ID de adjunto inválido.' });
      }

      const result = await this.postAttachmentBL.deleteAttachment(attachmentId, userId, isAdmin);
      return res.status(result.status).json({
        message: result.message
      });
    } catch (err) {
      console.error('Error deleting attachment:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al eliminar el adjunto.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener adjuntos por tipo
   * GET /api/forum/attachments/by-type
   */
  getAttachmentsByType = async (req, res) => {
    try {
      const postId = req.query.postId ? parseInt(req.query.postId) : null;
      const responseId = req.query.responseId ? parseInt(req.query.responseId) : null;
      const attachmentType = req.query.attachmentType;

      if (!attachmentType) {
        return res.status(400).json({ message: 'Tipo de adjunto requerido.' });
      }

      const result = await this.postAttachmentBL.getAttachmentsByType(postId, responseId, attachmentType);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting attachments by type:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener los adjuntos por tipo.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener estadísticas de adjuntos
   * GET /api/forum/attachments/stats
   */
  getAttachmentStats = async (req, res) => {
    try {
      const postId = req.query.postId ? parseInt(req.query.postId) : null;
      const responseId = req.query.responseId ? parseInt(req.query.responseId) : null;

      const result = await this.postAttachmentBL.getAttachmentStats(postId, responseId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting attachment stats:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener las estadísticas de adjuntos.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };
}
