import { SpecialtyBusinessLogic } from '../../BusinessLogic/Forum/SpecialtyBusinessLogic.js';

export class SpecialtyController {
  constructor({ db }) {
    this.specialtyBL = new SpecialtyBusinessLogic({
      SpecialtyModel: db.Specialty,
      sequelize: db.sequelize
    });
    this.db = db;
  }

  /**
   * Obtener todas las especialidades
   * GET /api/forum/specialties
   */
  getAllSpecialties = async (req, res) => {
    try {
      const includeInactive = req.query.includeInactive === 'true';

      const result = await this.specialtyBL.getAllSpecialties(includeInactive);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting specialties:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener las especialidades.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener una especialidad por ID
   * GET /api/forum/specialties/:id
   */
  getSpecialtyById = async (req, res) => {
    try {
      const specialtyId = parseInt(req.params.id);

      if (isNaN(specialtyId)) {
        return res.status(400).json({ message: 'ID de especialidad inválido.' });
      }

      const result = await this.specialtyBL.getSpecialtyById(specialtyId);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting specialty:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener la especialidad.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener una especialidad por slug
   * GET /api/forum/specialties/slug/:slug
   */
  getSpecialtyBySlug = async (req, res) => {
    try {
      const slug = req.params.slug;

      if (!slug) {
        return res.status(400).json({ message: 'Slug requerido.' });
      }

      const result = await this.specialtyBL.getSpecialtyBySlug(slug);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting specialty by slug:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener la especialidad.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Crear una especialidad (admin)
   * POST /api/forum/specialties
   */
  createSpecialty = async (req, res) => {
    try {
      const isAdmin = req.user?.RoleId === 1;

      if (!isAdmin) {
        return res.status(403).json({ message: 'No tienes permiso para crear especialidades.' });
      }

      const result = await this.specialtyBL.createSpecialty(req.body);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error creating specialty:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al crear la especialidad.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Actualizar una especialidad (admin)
   * PUT /api/forum/specialties/:id
   */
  updateSpecialty = async (req, res) => {
    try {
      const specialtyId = parseInt(req.params.id);
      const isAdmin = req.user?.RoleId === 1;

      if (!isAdmin) {
        return res.status(403).json({ message: 'No tienes permiso para actualizar especialidades.' });
      }

      if (isNaN(specialtyId)) {
        return res.status(400).json({ message: 'ID de especialidad inválido.' });
      }

      const result = await this.specialtyBL.updateSpecialty(specialtyId, req.body);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error updating specialty:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al actualizar la especialidad.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Eliminar una especialidad (admin)
   * DELETE /api/forum/specialties/:id
   */
  deleteSpecialty = async (req, res) => {
    try {
      const specialtyId = parseInt(req.params.id);
      const isAdmin = req.user?.RoleId === 1;

      if (!isAdmin) {
        return res.status(403).json({ message: 'No tienes permiso para eliminar especialidades.' });
      }

      if (isNaN(specialtyId)) {
        return res.status(400).json({ message: 'ID de especialidad inválido.' });
      }

      const result = await this.specialtyBL.deleteSpecialty(specialtyId);
      return res.status(result.status).json({
        message: result.message
      });
    } catch (err) {
      console.error('Error deleting specialty:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al eliminar la especialidad.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Activar/Desactivar especialidad (admin)
   * PATCH /api/forum/specialties/:id/status
   */
  toggleSpecialtyStatus = async (req, res) => {
    try {
      const specialtyId = parseInt(req.params.id);
      const isAdmin = req.user?.RoleId === 1;
      const { isActive } = req.body;

      if (!isAdmin) {
        return res.status(403).json({ message: 'No tienes permiso para cambiar el estado de especialidades.' });
      }

      if (isNaN(specialtyId)) {
        return res.status(400).json({ message: 'ID de especialidad inválido.' });
      }

      if (isActive === undefined) {
        return res.status(400).json({ message: 'Campo isActive requerido.' });
      }

      const result = await this.specialtyBL.toggleSpecialtyStatus(specialtyId, isActive);
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error toggling specialty status:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al cambiar el estado de la especialidad.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Reordenar especialidades (admin)
   * POST /api/forum/specialties/reorder
   */
  reorderSpecialties = async (req, res) => {
    try {
      const isAdmin = req.user?.RoleId === 1;

      if (!isAdmin) {
        return res.status(403).json({ message: 'No tienes permiso para reordenar especialidades.' });
      }

      const { orderArray } = req.body;

      if (!Array.isArray(orderArray)) {
        return res.status(400).json({ message: 'Se requiere un array de orden.' });
      }

      const result = await this.specialtyBL.reorderSpecialties(orderArray);
      return res.status(result.status).json({
        message: result.message
      });
    } catch (err) {
      console.error('Error reordering specialties:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al reordenar las especialidades.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };

  /**
   * Obtener estadísticas de especialidades
   * GET /api/forum/specialties/stats
   */
  getSpecialtiesStats = async (req, res) => {
    try {
      const result = await this.specialtyBL.getSpecialtiesStats();
      return res.status(result.status).json({
        message: result.message,
        data: result.data ?? null
      });
    } catch (err) {
      console.error('Error getting specialties stats:', err);
      return res.status(500).json({
        message: 'Ocurrió un error al obtener las estadísticas.',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    }
  };
}
