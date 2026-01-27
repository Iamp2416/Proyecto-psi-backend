import { safeTrim } from "../../../../Helpers/string.helper.js";

export class SpecialtyBusinessLogic {
  constructor({ SpecialtyModel, sequelize }) {
    this.specialty = SpecialtyModel;
    this.sequelize = sequelize;
  }

  /**
   * Obtener todas las especialidades activas
   */
  async getAllSpecialties(includeInactive = false) {
    const where = includeInactive ? {} : { is_active: true };

    const specialties = await this.specialty.findAll({
      where,
      order: [['display_order', 'ASC'], ['name', 'ASC']]
      // Sin attributes - el modelo maneja todo automáticamente
    });

    return {
      ok: true,
      status: 200,
      data: specialties
    };
  }

  /**
   * Obtener una especialidad por ID
   */
  async getSpecialtyById(specialtyId) {
    const specialty = await this.specialty.findByPk(specialtyId);

    if (!specialty) {
      return { ok: false, status: 404, message: "Especialidad no encontrada." };
    }

    return {
      ok: true,
      status: 200,
      data: specialty
    };
  }

  /**
   * Obtener una especialidad por slug
   */
  async getSpecialtyBySlug(slug) {
    const specialty = await this.specialty.findOne({
      where: { slug: safeTrim(slug) }
    });

    if (!specialty) {
      return { ok: false, status: 404, message: "Especialidad no encontrada." };
    }

    return {
      ok: true,
      status: 200,
      data: specialty
    };
  }

  /**
   * Crear una especialidad (admin)
   */
  async createSpecialty(payload) {
    const { name, slug, icon, description, isActive = true, displayOrder = 0 } = payload;

    // Verificar si ya existe el slug
    const existingSlug = await this.specialty.findOne({
      where: { slug: safeTrim(slug) }
    });

    if (existingSlug) {
      return { ok: false, status: 409, message: "El slug ya está en uso." };
    }

    const specialty = await this.specialty.create({
      name: safeTrim(name),
      slug: safeTrim(slug),
      icon: icon ? safeTrim(icon) : null,
      description: description ? safeTrim(description) : null,
      is_active: isActive,
      display_order: displayOrder
    });

    return {
      ok: true,
      status: 201,
      message: "Especialidad creada correctamente.",
      data: specialty
    };
  }

  /**
   * Actualizar una especialidad (admin)
   */
  async updateSpecialty(specialtyId, payload) {
    const specialty = await this.specialty.findByPk(specialtyId);

    if (!specialty) {
      return { ok: false, status: 404, message: "Especialidad no encontrada." };
    }

    const { name, slug, icon, description, isActive, displayOrder } = payload;

    // Si se cambia el slug, verificar que no exista
    if (slug && slug !== specialty.slug) {
      const existingSlug = await this.specialty.findOne({
        where: {
          slug: safeTrim(slug),
          id: { [this.sequelize.Op.ne]: specialtyId }
        }
      });

      if (existingSlug) {
        return { ok: false, status: 409, message: "El slug ya está en uso." };
      }
    }

    const updates = {};
    if (name !== undefined) updates.name = safeTrim(name);
    if (slug !== undefined) updates.slug = safeTrim(slug);
    if (icon !== undefined) updates.icon = icon ? safeTrim(icon) : null;
    if (description !== undefined) updates.description = description ? safeTrim(description) : null;
    if (isActive !== undefined) updates.is_active = isActive;
    if (displayOrder !== undefined) updates.display_order = displayOrder;

    await specialty.update(updates);

    return {
      ok: true,
      status: 200,
      message: "Especialidad actualizada correctamente.",
      data: specialty
    };
  }

  /**
   * Eliminar una especialidad (admin)
   */
  async deleteSpecialty(specialtyId) {
    const specialty = await this.specialty.findByPk(specialtyId);

    if (!specialty) {
      return { ok: false, status: 404, message: "Especialidad no encontrada." };
    }

    // Verificar si hay posts asociados
    const postsCount = await this.sequelize.models.ForumPost.count({
      where: { specialty_id: specialtyId }
    });

    if (postsCount > 0) {
      return {
        ok: false,
        status: 400,
        message: `No se puede eliminar la especialidad porque tiene ${postsCount} post(s) asociado(s).`
      };
    }

    await specialty.destroy();

    return {
      ok: true,
      status: 200,
      message: "Especialidad eliminada correctamente."
    };
  }

  /**
   * Activar/Desactivar una especialidad (admin)
   */
  async toggleSpecialtyStatus(specialtyId, isActive) {
    const specialty = await this.specialty.findByPk(specialtyId);

    if (!specialty) {
      return { ok: false, status: 404, message: "Especialidad no encontrada." };
    }

    await specialty.update({ is_active: isActive });

    return {
      ok: true,
      status: 200,
      message: `Especialidad ${isActive ? 'activada' : 'desactivada'} correctamente.`,
      data: specialty
    };
  }

  /**
   * Reordenar especialidades (admin)
   */
  async reorderSpecialties(orderArray) {
    // orderArray debe ser un array de { id, displayOrder }
    return this.sequelize.transaction(async (transaction) => {
      for (const item of orderArray) {
        await this.specialty.update(
          { display_order: item.displayOrder },
          { where: { id: item.id }, transaction }
        );
      }

      return {
        ok: true,
        status: 200,
        message: "Orden de especialidades actualizado correctamente."
      };
    });
  }

  /**
   * Obtener estadísticas de especialidades
   */
  async getSpecialtiesStats() {
    const stats = await this.specialty.findAll({
      attributes: [
        'id',
        'name',
        'slug',
        [this.sequelize.fn('COUNT', this.sequelize.col('posts.id')), 'postsCount']
      ],
      include: [
        {
          model: this.sequelize.models.ForumPost,
          as: 'posts',
          attributes: [],
          where: { status: 'published' },
          required: false
        }
      ],
      where: { is_active: true },
      group: ['Specialty.id'],
      order: [['display_order', 'ASC']]
    });

    return {
      ok: true,
      status: 200,
      data: stats
    };
  }
}