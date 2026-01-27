import { safeTrim } from "../../../../Helpers/string.helper.js";
import { Op } from 'sequelize';

export class ForumResponseBusinessLogic {
  constructor({ ForumResponseModel, ForumPostModel, UserModel, PostAttachmentModel, PostLikeModel, sequelize }) {
    this.forumResponse = ForumResponseModel;
    this.forumPost = ForumPostModel;
    this.user = UserModel;
    this.postAttachment = PostAttachmentModel;
    this.postLike = PostLikeModel;
    this.sequelize = sequelize;
  }

  /**
   * Crear una respuesta a un post
   */
  async createResponse(payload, userId) {
    const {
      postId,
      content,
      parentResponseId = null
    } = payload;

    return this.sequelize.transaction(async (transaction) => {
      // Validar que el post existe y no está cerrado
      const post = await this.forumPost.findByPk(postId, { transaction });
      if (!post) {
        return { ok: false, status: 404, message: "Post no encontrado." };
      }

      if (post.status === 'closed') {
        return { ok: false, status: 403, message: "No se pueden agregar respuestas a un post cerrado." };
      }

      if (post.status === 'archived') {
        return { ok: false, status: 403, message: "No se pueden agregar respuestas a un post archivado." };
      }

      // Si hay parentResponseId, validar que existe
      if (parentResponseId) {
        const parentResponse = await this.forumResponse.findOne({
          where: { id: parentResponseId, postId },
          transaction
        });

        if (!parentResponse) {
          return { ok: false, status: 404, message: "Respuesta padre no encontrada." };
        }
      }

      // Crear la respuesta
      const response = await this.forumResponse.create(
        {
          postId,
          userId,
          parentResponseId,
          content: safeTrim(content),
          status: 'published'
        },
        { transaction }
      );

      // Cargar relaciones
      await response.reload({
        include: [
          {
            model: this.user,
            as: 'author',
            attributes: ['id', 'Username', 'Email', 'FirstName', 'LastName1', 'MiddleName', 'LastName2']
          }
        ],
        transaction
      });

      return {
        ok: true,
        status: 201,
        message: "Respuesta creada correctamente.",
        data: response
      };
    });
  }

  /**
   * Obtener respuestas de un post
   */
  async getPostResponses(postId, filters = {}) {
    const {
      page = 1,
      limit = 50,
      sortBy = 'createdAt',
      sortOrder = 'ASC',
      includeReplies = true
    } = filters;

    // Validar que el post existe
    const post = await this.forumPost.findByPk(postId);
    if (!post) {
      return { ok: false, status: 404, message: "Post no encontrado." };
    }

    const offset = (page - 1) * limit;

    // Obtener respuestas principales (sin padre)
    const where = {
      postId,
      parentResponseId: null,
      status: { [Op.ne]: 'deleted' }
    };

    const includeOptions = [
      {
        model: this.user,
        as: 'author',
        attributes: ['id', 'Username', 'FirstName', 'LastName1', 'MiddleName', 'LastName2']
      },
      {
        model: this.postAttachment,
        as: 'attachments',
        attributes: ['id', 'fileName', 'filePath', 'fileType', 'attachmentType', 'fileSize', 'thumbnailPath']
      }
    ];

    // Si se incluyen las respuestas anidadas
    if (includeReplies) {
      includeOptions.push({
        model: this.forumResponse,
        as: 'replies',
        where: { status: { [Op.ne]: 'deleted' } },
        required: false,
        include: [
          {
            model: this.user,
            as: 'author',
            attributes: ['id', 'Username', 'FirstName', 'LastName1']
          }
        ],
        order: [['createdAt', 'ASC']]
      });
    }

    const { count, rows } = await this.forumResponse.findAndCountAll({
      where,
      include: includeOptions,
      order: [[sortBy, sortOrder]],
      limit,
      offset
    });

    return {
      ok: true,
      status: 200,
      data: {
        responses: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit)
        }
      }
    };
  }

  /**
   * Obtener una respuesta por ID
   */
  async getResponseById(responseId, currentUserId = null) {
    const response = await this.forumResponse.findByPk(responseId, {
      include: [
        {
          model: this.user,
          as: 'author',
          attributes: ['id', 'Username', 'Email', 'FirstName', 'LastName1', 'MiddleName', 'LastName2']
        },
        {
          model: this.forumPost,
          as: 'post',
          attributes: ['id', 'title', 'userId', 'status']
        },
        {
          model: this.forumResponse,
          as: 'parentResponse',
          attributes: ['id', 'content', 'userId'],
          include: [
            {
              model: this.user,
              as: 'author',
              attributes: ['id', 'Username', 'FirstName', 'LastName1']
            }
          ]
        },
        {
          model: this.postAttachment,
          as: 'attachments',
          attributes: ['id', 'fileName', 'filePath', 'fileType', 'attachmentType', 'fileSize', 'thumbnailPath']
        }
      ]
    });

    if (!response) {
      return { ok: false, status: 404, message: "Respuesta no encontrada." };
    }

    // Si hay usuario autenticado, verificar si tiene like
    let hasLike = false;

    if (currentUserId) {
      const like = await this.postLike.findOne({
        where: { userId: currentUserId, responseId }
      });
      hasLike = !!like;
    }

    return {
      ok: true,
      status: 200,
      data: {
        ...response.toJSON(),
        hasLike
      }
    };
  }

  /**
   * Actualizar una respuesta
   */
  async updateResponse(responseId, payload, userId, isAdmin = false) {
    const response = await this.forumResponse.findByPk(responseId, {
      include: [
        {
          model: this.forumPost,
          as: 'post',
          attributes: ['id', 'status']
        }
      ]
    });

    if (!response) {
      return { ok: false, status: 404, message: "Respuesta no encontrada." };
    }

    // Solo el autor o un admin pueden editar
    if (response.userId !== userId && !isAdmin) {
      return { ok: false, status: 403, message: "No tienes permiso para editar esta respuesta." };
    }

    // Validar que el post no esté cerrado
    if (response.post.status === 'closed' || response.post.status === 'archived') {
      return { ok: false, status: 403, message: "No se pueden editar respuestas de un post cerrado o archivado." };
    }

    const { content } = payload;

    if (content) {
      await response.update({ content: safeTrim(content) });
      await response.reload({
        include: [
          { model: this.user, as: 'author', attributes: ['id', 'Username', 'FirstName', 'LastName1'] }
        ]
      });
    }

    return {
      ok: true,
      status: 200,
      message: "Respuesta actualizada correctamente.",
      data: response
    };
  }

  /**
   * Eliminar una respuesta (soft delete)
   */
  async deleteResponse(responseId, userId, isAdmin = false) {
    const response = await this.forumResponse.findByPk(responseId);

    if (!response) {
      return { ok: false, status: 404, message: "Respuesta no encontrada." };
    }

    // Solo el autor o un admin pueden eliminar
    if (response.userId !== userId && !isAdmin) {
      return { ok: false, status: 403, message: "No tienes permiso para eliminar esta respuesta." };
    }

    await response.destroy(); // Soft delete gracias a paranoid: true

    return {
      ok: true,
      status: 200,
      message: "Respuesta eliminada correctamente."
    };
  }

  /**
   * Marcar respuesta como aceptada (solo el autor del post)
   */
  async markAsAccepted(responseId, userId) {
    const response = await this.forumResponse.findByPk(responseId, {
      include: [
        {
          model: this.forumPost,
          as: 'post',
          attributes: ['id', 'userId', 'status']
        }
      ]
    });

    if (!response) {
      return { ok: false, status: 404, message: "Respuesta no encontrada." };
    }

    // Solo el autor del post puede marcar respuesta como aceptada
    if (response.post.userId !== userId) {
      return { ok: false, status: 403, message: "Solo el autor del post puede marcar una respuesta como aceptada." };
    }

    // No se puede marcar en posts cerrados o archivados
    if (response.post.status === 'closed' || response.post.status === 'archived') {
      return { ok: false, status: 403, message: "No se puede marcar respuestas en posts cerrados o archivados." };
    }

    await response.markAsAccepted();

    return {
      ok: true,
      status: 200,
      message: "Respuesta marcada como aceptada.",
      data: response
    };
  }

  /**
   * Destacar respuesta (solo admins)
   */
  async highlightResponse(responseId, isHighlighted = true) {
    const response = await this.forumResponse.findByPk(responseId);

    if (!response) {
      return { ok: false, status: 404, message: "Respuesta no encontrada." };
    }

    await response.update({ isHighlighted });

    return {
      ok: true,
      status: 200,
      message: isHighlighted ? "Respuesta destacada." : "Respuesta no destacada.",
      data: response
    };
  }

  /**
   * Obtener respuestas de un usuario
   */
  async getUserResponses(userId, filters = {}) {
    const { page = 1, limit = 20 } = filters;
    const offset = (page - 1) * limit;

    const { count, rows } = await this.forumResponse.findAndCountAll({
      where: {
        userId,
        status: { [Op.ne]: 'deleted' }
      },
      include: [
        {
          model: this.forumPost,
          as: 'post',
          attributes: ['id', 'title', 'status']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    return {
      ok: true,
      status: 200,
      data: {
        responses: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit)
        }
      }
    };
  }
}
