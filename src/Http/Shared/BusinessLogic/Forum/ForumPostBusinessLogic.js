import { safeTrim } from "../../../../Helpers/string.helper.js";
import { Op } from 'sequelize';

export class ForumPostBusinessLogic {
  constructor({ ForumPostModel, UserModel, SpecialtyModel, ForumResponseModel, PostAttachmentModel, PostLikeModel, UserBookmarkModel, sequelize }) {
    this.forumPost = ForumPostModel;
    this.user = UserModel;
    this.specialty = SpecialtyModel;
    this.forumResponse = ForumResponseModel;
    this.postAttachment = PostAttachmentModel;
    this.postLike = PostLikeModel;
    this.userBookmark = UserBookmarkModel;
    this.sequelize = sequelize;
  }

  /**
   * Crear un nuevo post en el foro
   */
  async createPost(payload, userId) {
    const {
      title,
      content,
      specialtyId,
      status =  true,
      tags = [],
      metadata = null,
      isUrgent = false
    } = payload;

    return this.sequelize.transaction(async (transaction) => {
      const specialtyIdNum = Number(specialtyId);
      const userIdNum = Number(userId);
      const specialty = await this.specialty.findByPk(specialtyIdNum, { transaction });
      if (!specialty) {
        return { ok: false, status: 404, message: "La especialidad no existe." };
      }
      
      const isActive = specialty.is_active ?? specialty.isActive ?? specialty.status ?? true;
      
      if (!isActive) {
        return { ok: false, status: 404, message: "La especialidad no está activa." };
      }

      const post = await this.forumPost.create(
        {
          title: safeTrim(title),
          content: safeTrim(content),
          user_id: userIdNum,              
          specialty_id: specialtyIdNum, 
          status: Boolean(status),
          is_urgent: Boolean(isUrgent), 
          tags: (tags && tags.length > 0) ? JSON.stringify(tags) : null, 
          metadata: metadata || null,
          published_at: status ? new Date() : null
        },
        { transaction }
      );

      await post.reload({
        include: [
          { model: this.user, as: 'author', attributes: ['id', 'Username', 'Email', 'FirstName', 'LastName1'] },
          { model: this.specialty, as: 'specialty', attributes: ['id', 'name', 'slug', 'icon'] }
        ],
        transaction
      });

      return {
        ok: true,
        status: 201,
        message: "Post creado correctamente.",
        data: post
      };
    });
  }

  /**
   * Obtener un post por ID con todas sus relaciones
   */
  async getPostById(postId, currentUserId = null) {
    const post = await this.forumPost.findByPk(postId, {
      include: [
        {
          model: this.user,
          as: 'author',
          attributes: ['id', 'Username', 'Email', 'FirstName', 'LastName1', 'MiddleName', 'LastName2']
        },
        {
          model: this.specialty,
          as: 'specialty',
          attributes: ['id', 'name', 'slug', 'icon', 'description']
        },
        {
          model: this.user,
          as: 'urgentMarker',
          attributes: ['id', 'Username', 'FirstName', 'LastName1']
        },
        {
          model: this.postAttachment,
          as: 'attachments',
          attributes: ['id', 'fileName', 'filePath', 'fileType', 'attachmentType', 'fileSize', 'thumbnailPath']
        }
      ]
    });

    if (!post) {
      return { ok: false, status: 404, message: "Post no encontrado." };
    }

    await post.incrementViews();

    let hasBookmark = false;
    let hasLike = false;

    if (currentUserId) {
      const bookmark = await this.userBookmark.findOne({
        where: { userId: currentUserId, postId }
      });
      hasBookmark = !!bookmark;

      const like = await this.postLike.findOne({
        where: { userId: currentUserId, postId }
      });
      hasLike = !!like;
    }

    return {
      ok: true,
      status: 200,
      data: {
        ...post.toJSON(),
        hasBookmark,
        hasLike
      }
    };
  }

  /**
   * Listar posts con filtros y paginación
   */
  async listPosts(filters = {}, userId ) {
    const {
      specialtyId,
      postType,
      status = true,
      isUrgent,
      tags,
      search,
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = filters;

    const where = { status };

    if (status !== undefined) where.status = status;
    if (specialtyId) where.specialtyId = specialtyId;
    if (postType) where.postType = postType;
    if (isUrgent !== undefined) where.isUrgent = isUrgent;
    if (tags && tags.length > 0) where.tags = { [Op.overlap]: tags };
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { content: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const offset = (page - 1) * limit;

    const includes = [
      {
        model: this.user,
        as: 'author',
        attributes: ['Id', 'Username', 'FirstName', 'LastName1', 'Email']
      },
      {
        model: this.specialty,
        as: 'specialty',
        attributes: ['id', 'name', 'slug', 'icon']
      }
    ];
    if (userId) {
      includes.push({
        model: this.userBookmark,
        as: 'bookmarks',
        where: { user_id: userId },
        required: false, // LEFT JOIN
        attributes: ['id']
      });
    }
    const { count, rows } = await this.forumPost.findAndCountAll({
      where,
      include: includes,
      order: [[sortBy, sortOrder]],
      limit,
      offset
    });
    const postsWithBookmark = rows.map(post => {
      const postJSON = post.toJSON();
      
      // Si hay bookmarks del usuario, significa que está guardado
      const isBookmarked = userId && postJSON.bookmarks && postJSON.bookmarks.length > 0;
      
      // Eliminar el array de bookmarks del resultado (solo queremos el boolean)
      delete postJSON.bookmarks;
      
      return {
        ...postJSON,
        isBookmarked
      };
    });

    return {
      ok: true,
      status: 200,
      data: {
        posts: rows,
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
 * Toggle bookmark (agregar o quitar)
 */
 async toggleBookmark(postId, userId) {
  try {
    const post = await this.forumPost.findByPk(postId);
    
    if (!post) {
      return { ok: false, status: 404, message: 'Post no encontrado.' };
    }

    console.log('🔍 Buscando bookmark - userId:', userId, 'postId:', postId);
    console.log('🔍 Tipo userId:', typeof userId, 'Tipo postId:', typeof postId);

    // Buscar con raw query para evitar problemas de tipo
    const [existingBookmarks] = await this.sequelize.query(
      `SELECT id FROM UserBookmarks 
       WHERE user_id = :userId AND post_id = :postId`,
      {
        replacements: { 
          userId: Number(userId), 
          postId: Number(postId) 
        },
        type: this.sequelize.QueryTypes.SELECT
      }
    );

    console.log('📦 Bookmark existente:', existingBookmarks);

    if (existingBookmarks) {
      // Eliminar bookmark con raw query
      await this.sequelize.query(
        `DELETE FROM UserBookmarks WHERE user_id = :userId AND post_id = :postId`,
        {
          replacements: { 
            userId: Number(userId), 
            postId: Number(postId) 
          }
        }
      );
      
      // Decrementar contador
      await post.decrement('bookmarks_count');

      return {
        ok: true,
        status: 200,
        message: 'Bookmark eliminado.',
        data: { isBookmarked: false }
      };
    } else {
      // Crear bookmark con raw query
      await this.sequelize.query(
        `INSERT INTO UserBookmarks (user_id, post_id, created_at, updated_at)
         VALUES (:userId, :postId, GETDATE(), GETDATE())`,
        {
          replacements: { 
            userId: Number(userId), 
            postId: Number(postId) 
          }
        }
      );

      // Incrementar contador
      await post.increment('bookmarks_count');

      return {
        ok: true,
        status: 201,
        message: 'Bookmark agregado.',
        data: { isBookmarked: true }
      };
    }
  } catch (error) {
    console.error('❌ Error toggle bookmark:', error);
    return {
      ok: false,
      status: 500,
      message: 'Error al actualizar bookmark.',
      error: error.message
    };
  }
}

  /**
   * Actualizar un post
   */
  async updatePost(postId, payload, userId, isAdmin = false) {
    const post = await this.forumPost.findByPk(postId);

    if (!post) {
      return { ok: false, status: 404, message: "Post no encontrado." };
    }

    // Solo el autor o un admin pueden editar
    if (post.userId !== userId && !isAdmin) {
      return { ok: false, status: 403, message: "No tienes permiso para editar este post." };
    }

    const allowedFields = ['title', 'content', 'postType', 'status', 'tags', 'metadata'];
    const updates = {};

    for (const field of allowedFields) {
      if (payload[field] !== undefined) {
        if (field === 'title' || field === 'content') {
          updates[field] = safeTrim(payload[field]);
        } else {
          updates[field] = payload[field];
        }
      }
    }

    await post.update(updates);
    await post.reload({
      include: [
        { model: this.user, as: 'author', attributes: ['id', 'Username', 'FirstName', 'LastName1'] },
        { model: this.specialty, as: 'specialty', attributes: ['id', 'name', 'slug'] }
      ]
    });

    return {
      ok: true,
      status: 200,
      message: "Post actualizado correctamente.",
      data: post
    };
  }

  /**
   * Eliminar un post (lo desactiva)
   */
  async deletePost(postId, userId, isAdmin = false) {
    const post = await this.forumPost.findByPk(postId);

    if (!post) {
      return { ok: false, status: 404, message: "Post no encontrado." };
    }

    if (post.userId !== userId && !isAdmin) {
      return { ok: false, status: 403, message: "No tienes permiso para eliminar este post." };
    }

    await post.update({ status: false });

    return {
      ok: true,
      status: 200,
      message: "Post desactivado correctamente.",
      data: post
    };
}

  /**
   * Marcar post como urgente (solo admins)
   */
  async markAsUrgent(postId, adminId) {
    const post = await this.forumPost.findByPk(postId);

    if (!post) {
      return { ok: false, status: 404, message: "Post no encontrado." };
    }

    await post.markAsUrgent(adminId);

    return {
      ok: true,
      status: 200,
      message: "Post marcado como urgente.",
      data: post
    };
  }

  /**
   * Quitar marca de urgente (solo admins)
   */
  async unmarkAsUrgent(postId) {
    const post = await this.forumPost.findByPk(postId);

    if (!post) {
      return { ok: false, status: 404, message: "Post no encontrado." };
    }

    await post.unmarkAsUrgent();

    return {
      ok: true,
      status: 200,
      message: "Marca de urgente eliminada.",
      data: post
    };
  }

  /**
   * Cerrar un post
   */
  async closePost(postId, userId, isAdmin = false) {
    const post = await this.forumPost.findByPk(postId);

    if (!post) {
      return { ok: false, status: 404, message: "Post no encontrado." };
    }

    if (post.userId !== userId && !isAdmin) {
      return { ok: false, status: 403, message: "No tienes permiso para cerrar este post." };
    }

    await post.update({ status: 'closed' });

    return {
      ok: true,
      status: 200,
      message: "Post cerrado correctamente.",
      data: post
    };
  }

  /**
   * Obtener posts por usuario
   */
  async getUserPosts(userId, filters = {}) {
    const { page = 1, limit = 20, status } = filters;
    const where = { userId };

    if (status) where.status = status;

    const offset = (page - 1) * limit;

    const { count, rows } = await this.forumPost.findAndCountAll({
      where,
      include: [
        {
          model: this.specialty,
          as: 'specialty',
          attributes: ['id', 'name', 'slug', 'icon']
        }
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset
    });

    return {
      ok: true,
      status: 200,
      data: {
        posts: rows,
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
   * Obtener posts marcados como urgentes
   */
  async getUrgentPosts(filters = {}) {
    const { specialtyId, page = 1, limit = 20 } = filters;
    const where = { isUrgent: true, status: true };

    if (specialtyId) where.specialtyId = specialtyId;

    const offset = (page - 1) * limit;

    const { count, rows } = await this.forumPost.findAndCountAll({
      where,
      include: [
        {
          model: this.user,
          as: 'author',
          attributes: ['id', 'Username', 'FirstName', 'LastName1']
        },
        {
          model: this.specialty,
          as: 'specialty',
          attributes: ['id', 'name', 'slug', 'icon']
        },
        {
          model: this.user,
          as: 'urgentMarker',
          attributes: ['id', 'Username', 'FirstName', 'LastName1']
        }
      ],
      order: [['markedUrgentAt', 'DESC']],
      limit,
      offset
    });

    return {
      ok: true,
      status: 200,
      data: {
        posts: rows,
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
