import { safeTrim } from "../../../../Helpers/string.helper.js";

export class UserBookmarkBusinessLogic {
  constructor({ UserBookmarkModel, ForumPostModel, UserModel, SpecialtyModel, sequelize }) {
    this.userBookmark = UserBookmarkModel;
    this.forumPost = ForumPostModel;
    this.user = UserModel;
    this.specialty = SpecialtyModel;
    this.sequelize = sequelize;
  }

  /**
   * Agregar un bookmark a un post
   */
  async addBookmark(payload, userId) {
    const { postId, notes = null, customTags = [] } = payload;

    return this.sequelize.transaction(async (transaction) => {
      // Validar que el post existe
      const post = await this.forumPost.findByPk(postId, { transaction });
      if (!post) {
        return { ok: false, status: 404, message: "Post no encontrado." };
      }

      // Verificar si ya existe un bookmark
      const existingBookmark = await this.userBookmark.findOne({
        where: { userId, postId },
        transaction
      });

      if (existingBookmark) {
        return { ok: false, status: 409, message: "Ya has guardado este post en tus bookmarks." };
      }

      // Crear el bookmark
      const bookmark = await this.userBookmark.create(
        {
          userId,
          postId,
          notes: notes ? safeTrim(notes) : null,
          customTags: Array.isArray(customTags) ? customTags : []
        },
        { transaction }
      );

      // Cargar relaciones
      await bookmark.reload({
        include: [
          {
            model: this.forumPost,
            as: 'post',
            attributes: ['id', 'title', 'postType', 'status'],
            include: [
              {
                model: this.specialty,
                as: 'specialty',
                attributes: ['id', 'name', 'slug', 'icon']
              }
            ]
          }
        ],
        transaction
      });

      return {
        ok: true,
        status: 201,
        message: "Post guardado en bookmarks.",
        data: bookmark
      };
    });
  }

  /**
   * Eliminar un bookmark
   */
  async removeBookmark(postId, userId) {
    const bookmark = await this.userBookmark.findOne({
      where: { userId, postId }
    });

    if (!bookmark) {
      return { ok: false, status: 404, message: "Bookmark no encontrado." };
    }

    await bookmark.destroy();

    return {
      ok: true,
      status: 200,
      message: "Bookmark eliminado correctamente."
    };
  }

  /**
   * Actualizar notas y tags de un bookmark
   */
  async updateBookmark(postId, payload, userId) {
    const { notes, customTags } = payload;

    const bookmark = await this.userBookmark.findOne({
      where: { userId, postId }
    });

    if (!bookmark) {
      return { ok: false, status: 404, message: "Bookmark no encontrado." };
    }

    const updates = {};
    if (notes !== undefined) updates.notes = notes ? safeTrim(notes) : null;
    if (customTags !== undefined) updates.customTags = Array.isArray(customTags) ? customTags : [];

    await bookmark.update(updates);
    await bookmark.reload({
      include: [
        {
          model: this.forumPost,
          as: 'post',
          attributes: ['id', 'title', 'postType', 'status']
        }
      ]
    });

    return {
      ok: true,
      status: 200,
      message: "Bookmark actualizado correctamente.",
      data: bookmark
    };
  }

  /**
   * Obtener bookmarks de un usuario
   */
  async getUserBookmarks(userId, filters = {}) {
    const {
      page = 1,
      limit = 20,
      specialtyId,
      customTag,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = filters;

    const where = { userId };
    const offset = (page - 1) * limit;

    // Incluir post con filtros
    const postInclude = {
      model: this.forumPost,
      as: 'post',
      attributes: ['id', 'title', 'content', 'postType', 'status', 'viewsCount', 'responsesCount', 'createdAt'],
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
        }
      ]
    };

    // Si se especifica una especialidad, filtrar por ella
    if (specialtyId) {
      postInclude.where = { specialtyId };
    }

    // Si se especifica un tag personalizado, filtrar
    if (customTag) {
      where.customTags = { [this.sequelize.Op.contains]: [customTag] };
    }

    const { count, rows } = await this.userBookmark.findAndCountAll({
      where,
      include: [postInclude],
      order: [[sortBy, sortOrder]],
      limit,
      offset
    });

    return {
      ok: true,
      status: 200,
      data: {
        bookmarks: rows,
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
   * Verificar si un usuario tiene un bookmark en un post
   */
  async checkUserBookmark(userId, postId) {
    const bookmark = await this.userBookmark.findOne({
      where: { userId, postId }
    });

    return {
      ok: true,
      status: 200,
      data: {
        hasBookmark: !!bookmark,
        bookmark: bookmark || null
      }
    };
  }

  /**
   * Obtener todos los tags personalizados de un usuario
   */
  async getUserCustomTags(userId) {
    const bookmarks = await this.userBookmark.findAll({
      where: { userId },
      attributes: ['customTags']
    });

    // Extraer todos los tags únicos
    const allTags = bookmarks.reduce((tags, bookmark) => {
      if (bookmark.customTags && bookmark.customTags.length > 0) {
        tags.push(...bookmark.customTags);
      }
      return tags;
    }, []);

    const uniqueTags = [...new Set(allTags)];

    return {
      ok: true,
      status: 200,
      data: {
        tags: uniqueTags
      }
    };
  }

  /**
   * Obtener estadísticas de bookmarks de un usuario
   */
  async getUserBookmarkStats(userId) {
    const total = await this.userBookmark.count({
      where: { userId }
    });

    // Contar por especialidad
    const bySpecialty = await this.userBookmark.findAll({
      where: { userId },
      attributes: [
        [this.sequelize.fn('COUNT', this.sequelize.col('UserBookmark.id')), 'count']
      ],
      include: [
        {
          model: this.forumPost,
          as: 'post',
          attributes: [],
          include: [
            {
              model: this.specialty,
              as: 'specialty',
              attributes: ['id', 'name', 'slug']
            }
          ]
        }
      ],
      group: ['post.specialty.id', 'post.specialty.name', 'post.specialty.slug'],
      raw: false
    });

    return {
      ok: true,
      status: 200,
      data: {
        total,
        bySpecialty
      }
    };
  }

  /**
   * Obtener posts más guardados (trending bookmarks)
   */
  async getTrendingBookmarks(filters = {}) {
    const { specialtyId, limit = 10, days = 7 } = filters;

    const dateFilter = new Date();
    dateFilter.setDate(dateFilter.getDate() - days);

    const where = {
      createdAt: { [this.sequelize.Op.gte]: dateFilter }
    };

    const topBookmarked = await this.userBookmark.findAll({
      where,
      attributes: [
        'postId',
        [this.sequelize.fn('COUNT', this.sequelize.col('UserBookmark.id')), 'bookmarkCount']
      ],
      include: [
        {
          model: this.forumPost,
          as: 'post',
          attributes: ['id', 'title', 'postType', 'specialtyId', 'viewsCount', 'responsesCount'],
          where: specialtyId ? { specialtyId } : {},
          include: [
            {
              model: this.specialty,
              as: 'specialty',
              attributes: ['id', 'name', 'slug', 'icon']
            },
            {
              model: this.user,
              as: 'author',
              attributes: ['id', 'Username', 'FirstName', 'LastName1']
            }
          ]
        }
      ],
      group: ['postId', 'post.id', 'post.specialty.id', 'post.author.id'],
      order: [[this.sequelize.literal('bookmarkCount'), 'DESC']],
      limit
    });

    return {
      ok: true,
      status: 200,
      data: topBookmarked
    };
  }
}
