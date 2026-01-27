export class PostLikeBusinessLogic {
  constructor({ PostLikeModel, ForumPostModel, ForumResponseModel, UserModel, sequelize }) {
    this.postLike = PostLikeModel;
    this.forumPost = ForumPostModel;
    this.forumResponse = ForumResponseModel;
    this.user = UserModel;
    this.sequelize = sequelize;
  }

  /**
   * Agregar un like a un post o respuesta
   */
  async addLike(payload, userId) {
    const { postId, responseId, reactionType = 'like' } = payload;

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
      }

      if (responseId) {
        const response = await this.forumResponse.findByPk(responseId, { transaction });
        if (!response) {
          return { ok: false, status: 404, message: "Respuesta no encontrada." };
        }
      }

      // Verificar si ya existe un like
      const existingLike = await this.postLike.findOne({
        where: {
          userId,
          ...(postId ? { postId } : { responseId })
        },
        transaction
      });

      if (existingLike) {
        // Si el tipo de reacción es el mismo, eliminar el like (toggle)
        if (existingLike.reactionType === reactionType) {
          await existingLike.destroy({ transaction });
          return {
            ok: true,
            status: 200,
            message: "Like eliminado.",
            data: { action: 'removed' }
          };
        } else {
          // Si el tipo de reacción es diferente, actualizar
          await existingLike.update({ reactionType }, { transaction });
          return {
            ok: true,
            status: 200,
            message: "Reacción actualizada.",
            data: { action: 'updated', like: existingLike }
          };
        }
      }

      // Crear nuevo like
      const like = await this.postLike.create(
        {
          userId,
          postId: postId || null,
          responseId: responseId || null,
          reactionType
        },
        { transaction }
      );

      return {
        ok: true,
        status: 201,
        message: "Like agregado.",
        data: { action: 'added', like }
      };
    });
  }

  /**
   * Eliminar un like
   */
  async removeLike(payload, userId) {
    const { postId, responseId } = payload;

    // Validar que se proporcione postId o responseId, pero no ambos
    if ((postId && responseId) || (!postId && !responseId)) {
      return { ok: false, status: 422, message: "Debe proporcionar postId o responseId, pero no ambos." };
    }

    const like = await this.postLike.findOne({
      where: {
        userId,
        ...(postId ? { postId } : { responseId })
      }
    });

    if (!like) {
      return { ok: false, status: 404, message: "Like no encontrado." };
    }

    await like.destroy();

    return {
      ok: true,
      status: 200,
      message: "Like eliminado correctamente."
    };
  }

  /**
   * Obtener likes de un post
   */
  async getPostLikes(postId, filters = {}) {
    const { page = 1, limit = 50, reactionType } = filters;
    const offset = (page - 1) * limit;

    const where = { postId };
    if (reactionType) where.reactionType = reactionType;

    const { count, rows } = await this.postLike.findAndCountAll({
      where,
      include: [
        {
          model: this.user,
          as: 'user',
          attributes: ['id', 'Username', 'FirstName', 'LastName1']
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
        likes: rows,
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
   * Obtener likes de una respuesta
   */
  async getResponseLikes(responseId, filters = {}) {
    const { page = 1, limit = 50, reactionType } = filters;
    const offset = (page - 1) * limit;

    const where = { responseId };
    if (reactionType) where.reactionType = reactionType;

    const { count, rows } = await this.postLike.findAndCountAll({
      where,
      include: [
        {
          model: this.user,
          as: 'user',
          attributes: ['id', 'Username', 'FirstName', 'LastName1']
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
        likes: rows,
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
   * Verificar si un usuario ha dado like a un post o respuesta
   */
  async checkUserLike(userId, postId = null, responseId = null) {
    if ((!postId && !responseId) || (postId && responseId)) {
      return { ok: false, status: 422, message: "Debe proporcionar postId o responseId, pero no ambos." };
    }

    const like = await this.postLike.findOne({
      where: {
        userId,
        ...(postId ? { postId } : { responseId })
      }
    });

    return {
      ok: true,
      status: 200,
      data: {
        hasLike: !!like,
        reactionType: like ? like.reactionType : null
      }
    };
  }

  /**
   * Obtener estadísticas de likes por tipo de reacción
   */
  async getLikesStats(postId = null, responseId = null) {
    if ((!postId && !responseId) || (postId && responseId)) {
      return { ok: false, status: 422, message: "Debe proporcionar postId o responseId, pero no ambos." };
    }

    const where = postId ? { postId } : { responseId };

    const stats = await this.postLike.findAll({
      where,
      attributes: [
        'reactionType',
        [this.sequelize.fn('COUNT', this.sequelize.col('id')), 'count']
      ],
      group: ['reactionType']
    });

    const formattedStats = stats.reduce((acc, stat) => {
      acc[stat.reactionType] = parseInt(stat.dataValues.count);
      return acc;
    }, {});

    const total = Object.values(formattedStats).reduce((sum, count) => sum + count, 0);

    return {
      ok: true,
      status: 200,
      data: {
        total,
        byType: formattedStats
      }
    };
  }

  /**
   * Obtener posts con más likes
   */
  async getTopLikedPosts(filters = {}) {
    const { specialtyId, limit = 10, days = 7 } = filters;

    const dateFilter = new Date();
    dateFilter.setDate(dateFilter.getDate() - days);

    const where = {
      createdAt: { [this.sequelize.Op.gte]: dateFilter }
    };

    if (specialtyId) where.postId = specialtyId;

    const topPosts = await this.postLike.findAll({
      where,
      attributes: [
        'postId',
        [this.sequelize.fn('COUNT', this.sequelize.col('PostLike.id')), 'likesCount']
      ],
      include: [
        {
          model: this.forumPost,
          as: 'post',
          attributes: ['id', 'title', 'postType', 'specialtyId']
        }
      ],
      group: ['postId', 'post.id'],
      order: [[this.sequelize.literal('likesCount'), 'DESC']],
      limit
    });

    return {
      ok: true,
      status: 200,
      data: topPosts
    };
  }
}
