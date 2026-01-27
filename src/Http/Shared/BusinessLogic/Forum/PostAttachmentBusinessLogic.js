import { safeTrim } from "../../../../Helpers/string.helper.js";
import path from 'path';
import fs from 'fs/promises';

export class PostAttachmentBusinessLogic {
  constructor({ PostAttachmentModel, ForumPostModel, ForumResponseModel, UserModel, sequelize }) {
    this.postAttachment = PostAttachmentModel;
    this.forumPost = ForumPostModel;
    this.forumResponse = ForumResponseModel;
    this.user = UserModel;
    this.sequelize = sequelize;
  }

  /**
   * Determinar el tipo de archivo adjunto según el tipo MIME
   */
  getAttachmentType(mimeType) {
    if (!mimeType) return 'other';

    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (
      mimeType.startsWith('application/pdf') ||
      mimeType.startsWith('application/msword') ||
      mimeType.startsWith('application/vnd.') ||
      mimeType.startsWith('text/')
    ) {
      return 'document';
    }

    return 'other';
  }

  /**
   * Agregar un archivo adjunto a un post o respuesta
   */
  async addAttachment(payload, userId) {
    const {
      postId,
      responseId,
      fileName,
      filePath,
      fileType,
      fileSize,
      imageWidth = null,
      imageHeight = null,
      thumbnailPath = null,
      displayOrder = 0
    } = payload;

    // Validar que se proporcione postId o responseId, pero no ambos
    if ((postId && responseId) || (!postId && !responseId)) {
      return { ok: false, status: 422, message: "Debe proporcionar postId o responseId, pero no ambos." };
    }

    return this.sequelize.transaction(async (transaction) => {
      // Verificar que el post o respuesta existe
      if (postId) {
        const post = await this.forumPost.findByPk(postId, { transaction });
        if (!post) {
          return { ok: false, status: 404, message: "Post no encontrado." };
        }

        // Verificar que el usuario es el autor del post
        if (post.userId !== userId) {
          return { ok: false, status: 403, message: "No tienes permiso para agregar archivos a este post." };
        }
      }

      if (responseId) {
        const response = await this.forumResponse.findByPk(responseId, { transaction });
        if (!response) {
          return { ok: false, status: 404, message: "Respuesta no encontrada." };
        }

        // Verificar que el usuario es el autor de la respuesta
        if (response.userId !== userId) {
          return { ok: false, status: 403, message: "No tienes permiso para agregar archivos a esta respuesta." };
        }
      }

      // Determinar el tipo de adjunto
      const attachmentType = this.getAttachmentType(fileType);

      // Crear el adjunto
      const attachment = await this.postAttachment.create(
        {
          postId: postId || null,
          responseId: responseId || null,
          uploadedBy: userId,
          fileName: safeTrim(fileName),
          filePath: safeTrim(filePath),
          fileType: fileType || null,
          attachmentType,
          fileSize: fileSize || null,
          imageWidth,
          imageHeight,
          thumbnailPath: thumbnailPath || null,
          displayOrder
        },
        { transaction }
      );

      return {
        ok: true,
        status: 201,
        message: "Archivo adjunto agregado correctamente.",
        data: attachment
      };
    });
  }

  /**
   * Obtener adjuntos de un post
   */
  async getPostAttachments(postId) {
    const post = await this.forumPost.findByPk(postId);
    if (!post) {
      return { ok: false, status: 404, message: "Post no encontrado." };
    }

    const attachments = await this.postAttachment.findAll({
      where: { postId },
      include: [
        {
          model: this.user,
          as: 'uploader',
          attributes: ['id', 'Username', 'FirstName', 'LastName1']
        }
      ],
      order: [['displayOrder', 'ASC'], ['createdAt', 'ASC']]
    });

    return {
      ok: true,
      status: 200,
      data: attachments
    };
  }

  /**
   * Obtener adjuntos de una respuesta
   */
  async getResponseAttachments(responseId) {
    const response = await this.forumResponse.findByPk(responseId);
    if (!response) {
      return { ok: false, status: 404, message: "Respuesta no encontrada." };
    }

    const attachments = await this.postAttachment.findAll({
      where: { responseId },
      include: [
        {
          model: this.user,
          as: 'uploader',
          attributes: ['id', 'Username', 'FirstName', 'LastName1']
        }
      ],
      order: [['displayOrder', 'ASC'], ['createdAt', 'ASC']]
    });

    return {
      ok: true,
      status: 200,
      data: attachments
    };
  }

  /**
   * Obtener un adjunto por ID
   */
  async getAttachmentById(attachmentId) {
    const attachment = await this.postAttachment.findByPk(attachmentId, {
      include: [
        {
          model: this.user,
          as: 'uploader',
          attributes: ['id', 'Username', 'FirstName', 'LastName1']
        }
      ]
    });

    if (!attachment) {
      return { ok: false, status: 404, message: "Adjunto no encontrado." };
    }

    return {
      ok: true,
      status: 200,
      data: attachment
    };
  }

  /**
   * Actualizar orden de visualización de adjuntos
   */
  async updateDisplayOrder(attachmentId, displayOrder, userId) {
    const attachment = await this.postAttachment.findByPk(attachmentId);

    if (!attachment) {
      return { ok: false, status: 404, message: "Adjunto no encontrado." };
    }

    // Verificar permisos
    if (attachment.uploadedBy !== userId) {
      // Verificar si es el autor del post/respuesta
      if (attachment.postId) {
        const post = await this.forumPost.findByPk(attachment.postId);
        if (!post || post.userId !== userId) {
          return { ok: false, status: 403, message: "No tienes permiso para modificar este adjunto." };
        }
      } else if (attachment.responseId) {
        const response = await this.forumResponse.findByPk(attachment.responseId);
        if (!response || response.userId !== userId) {
          return { ok: false, status: 403, message: "No tienes permiso para modificar este adjunto." };
        }
      }
    }

    await attachment.update({ displayOrder });

    return {
      ok: true,
      status: 200,
      message: "Orden actualizado correctamente.",
      data: attachment
    };
  }

  /**
   * Eliminar un adjunto
   */
  async deleteAttachment(attachmentId, userId, isAdmin = false) {
    const attachment = await this.postAttachment.findByPk(attachmentId);

    if (!attachment) {
      return { ok: false, status: 404, message: "Adjunto no encontrado." };
    }

    // Verificar permisos
    let hasPermission = attachment.uploadedBy === userId || isAdmin;

    if (!hasPermission) {
      // Verificar si es el autor del post/respuesta
      if (attachment.postId) {
        const post = await this.forumPost.findByPk(attachment.postId);
        hasPermission = post && post.userId === userId;
      } else if (attachment.responseId) {
        const response = await this.forumResponse.findByPk(attachment.responseId);
        hasPermission = response && response.userId === userId;
      }
    }

    if (!hasPermission) {
      return { ok: false, status: 403, message: "No tienes permiso para eliminar este adjunto." };
    }

    // Intentar eliminar el archivo físico
    try {
      await fs.unlink(attachment.filePath);

      // Eliminar thumbnail si existe
      if (attachment.thumbnailPath) {
        await fs.unlink(attachment.thumbnailPath).catch(() => {
          // Ignorar si no existe el thumbnail
        });
      }
    } catch (error) {
      // Si el archivo no existe, continuar con la eliminación del registro
      console.error('Error al eliminar archivo físico:', error);
    }

    // Eliminar registro de la base de datos
    await attachment.destroy();

    return {
      ok: true,
      status: 200,
      message: "Adjunto eliminado correctamente."
    };
  }

  /**
   * Obtener adjuntos por tipo
   */
  async getAttachmentsByType(postId, responseId, attachmentType) {
    if ((postId && responseId) || (!postId && !responseId)) {
      return { ok: false, status: 422, message: "Debe proporcionar postId o responseId, pero no ambos." };
    }

    const where = {
      ...(postId ? { postId } : { responseId }),
      attachmentType
    };

    const attachments = await this.postAttachment.findAll({
      where,
      include: [
        {
          model: this.user,
          as: 'uploader',
          attributes: ['id', 'Username', 'FirstName', 'LastName1']
        }
      ],
      order: [['displayOrder', 'ASC'], ['createdAt', 'ASC']]
    });

    return {
      ok: true,
      status: 200,
      data: attachments
    };
  }

  /**
   * Obtener estadísticas de adjuntos
   */
  async getAttachmentStats(postId = null, responseId = null) {
    if (postId && responseId) {
      return { ok: false, status: 422, message: "Debe proporcionar postId o responseId, pero no ambos." };
    }

    const where = {};
    if (postId) where.postId = postId;
    if (responseId) where.responseId = responseId;

    const stats = await this.postAttachment.findAll({
      where,
      attributes: [
        'attachmentType',
        [this.sequelize.fn('COUNT', this.sequelize.col('id')), 'count'],
        [this.sequelize.fn('SUM', this.sequelize.col('file_size')), 'totalSize']
      ],
      group: ['attachmentType']
    });

    const formattedStats = stats.reduce((acc, stat) => {
      acc[stat.attachmentType] = {
        count: parseInt(stat.dataValues.count),
        totalSize: parseInt(stat.dataValues.totalSize || 0)
      };
      return acc;
    }, {});

    const totalCount = Object.values(formattedStats).reduce((sum, item) => sum + item.count, 0);
    const totalSize = Object.values(formattedStats).reduce((sum, item) => sum + item.totalSize, 0);

    return {
      ok: true,
      status: 200,
      data: {
        total: {
          count: totalCount,
          size: totalSize
        },
        byType: formattedStats
      }
    };
  }
}
