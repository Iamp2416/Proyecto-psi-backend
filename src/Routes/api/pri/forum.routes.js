import { Router } from 'express';
import { ForumPostController } from '../../../Http/Shared/Controllers/Forum/ForumPostController.js';
import { ForumResponseController } from '../../../Http/Shared/Controllers/Forum/ForumResponseController.js';
import { PostLikeController } from '../../../Http/Shared/Controllers/Forum/PostLikeController.js';
import { UserBookmarkController } from '../../../Http/Shared/Controllers/Forum/UserBookmarkController.js';
import { PostAttachmentController } from '../../../Http/Shared/Controllers/Forum/PostAttachmentController.js';
import { SpecialtyController } from '../../../Http/Shared/Controllers/Forum/SpecialtyController.js';
import { authJwtForum } from '../../../Http/Middlewares/AuthJwtForumAdapter.js';
import { authJwtForumOptional } from '../../../Http/Middlewares/AuthJwtForumOptional.js';


/**
 * Rutas del Foro
 * Base: /api/forum
 */
export function createForumRoutes({ db }) {
  const router = Router();

  // Inicializar controladores
  const postController = new ForumPostController({ db });
  const responseController = new ForumResponseController({ db });
  const likeController = new PostLikeController({ db });
  const bookmarkController = new UserBookmarkController({ db });
  const attachmentController = new PostAttachmentController({ db });
  const specialtyController = new SpecialtyController({ db });

  // ==================== POSTS ====================

  // Públicas (sin autenticación o con autenticación opcional)
  router.get('/posts', authJwtForumOptional, postController.listPosts); // Listar posts
  router.get('/posts/urgent', authJwtForumOptional, postController.getUrgentPosts); // Posts urgentes
  router.get('/posts/:id', authJwtForumOptional, postController.getPostById); // Ver un post

  // Protegidas (requieren autenticación)
  router.post('/posts', authJwtForum, postController.createPost); // Crear post
  router.put('/posts/:id', authJwtForum, postController.updatePost); // Actualizar post
  router.delete('/posts/:id', authJwtForum, postController.deletePost); // Eliminar post
  router.post('/posts/:id/close', authJwtForum, postController.closePost); // Cerrar post
  router.post('/posts/:id/urgent', authJwtForum, postController.markAsUrgent); // Marcar urgente (admin)
  router.delete('/posts/:id/urgent', authJwtForum, postController.unmarkAsUrgent); // Quitar urgente (admin)
  router.post('/posts/:id/bookmark', authJwtForum, postController.toggleBookmark);


  // ==================== RESPONSES ====================

  // Públicas
  router.get('/posts/:postId/responses', responseController.getPostResponses); // Obtener respuestas de un post
  router.get('/responses/:id', responseController.getResponseById); // Ver una respuesta

  // Protegidas
  router.post('/responses', authJwtForum, responseController.createResponse); // Crear respuesta
  router.put('/responses/:id', authJwtForum, responseController.updateResponse); // Actualizar respuesta
  router.delete('/responses/:id', authJwtForum, responseController.deleteResponse); // Eliminar respuesta
  router.post('/responses/:id/accept', authJwtForum, responseController.markAsAccepted); // Marcar como aceptada
  router.post('/responses/:id/highlight', authJwtForum, responseController.highlightResponse); // Destacar (admin)

  // ==================== LIKES ====================

  // Públicas
  router.get('/posts/:postId/likes', likeController.getPostLikes); // Likes de un post
  router.get('/responses/:responseId/likes', likeController.getResponseLikes); // Likes de una respuesta
  router.get('/likes/stats', likeController.getLikesStats); // Estadísticas de likes
  router.get('/likes/top-posts', likeController.getTopLikedPosts); // Posts más populares

  // Protegidas
  router.post('/likes', authJwtForum, likeController.addLike); // Agregar/quitar like (toggle)
  router.delete('/likes', authJwtForum, likeController.removeLike); // Eliminar like
  router.get('/likes/check', authJwtForum, likeController.checkUserLike); // Verificar si usuario dio like

  // ==================== BOOKMARKS ====================

  // Protegidas (todas requieren autenticación)
  router.post('/bookmarks', authJwtForum, bookmarkController.addBookmark); // Agregar bookmark
  router.get('/bookmarks', authJwtForum, bookmarkController.getUserBookmarks); // Mis bookmarks
  router.get('/bookmarks/check/:postId', authJwtForum, bookmarkController.checkUserBookmark); // Verificar bookmark
  router.get('/bookmarks/tags', authJwtForum, bookmarkController.getUserCustomTags); // Mis tags
  router.get('/bookmarks/stats', authJwtForum, bookmarkController.getUserBookmarkStats); // Mis estadísticas
  router.put('/bookmarks/:postId', authJwtForum, bookmarkController.updateBookmark); // Actualizar bookmark
  router.delete('/bookmarks/:postId', authJwtForum, bookmarkController.removeBookmark); // Eliminar bookmark

  // Públicas
  router.get('/bookmarks/trending', bookmarkController.getTrendingBookmarks); // Posts más guardados

  // ==================== ATTACHMENTS ====================

  // Públicas
  router.get('/posts/:postId/attachments', attachmentController.getPostAttachments); // Adjuntos de post
  router.get('/responses/:responseId/attachments', attachmentController.getResponseAttachments); // Adjuntos de respuesta
  router.get('/attachments/:id', attachmentController.getAttachmentById); // Ver adjunto
  router.get('/attachments/by-type', attachmentController.getAttachmentsByType); // Adjuntos por tipo
  router.get('/attachments/stats', attachmentController.getAttachmentStats); // Estadísticas de adjuntos

  // Protegidas
  router.post('/attachments', authJwtForum, attachmentController.addAttachment); // Subir adjunto
  router.patch('/attachments/:id/order', authJwtForum, attachmentController.updateDisplayOrder); // Cambiar orden
  router.delete('/attachments/:id', authJwtForum, attachmentController.deleteAttachment); // Eliminar adjunto

  // ==================== SPECIALTIES ====================

  // Públicas
  router.get('/specialties', specialtyController.getAllSpecialties); // Listar especialidades
  router.get('/specialties/stats', specialtyController.getSpecialtiesStats); // Estadísticas de especialidades
  router.get('/specialties/slug/:slug', specialtyController.getSpecialtyBySlug); // Obtener por slug
  router.get('/specialties/:id', specialtyController.getSpecialtyById); // Obtener por ID

  // Protegidas (admin)
  router.post('/specialties', authJwtForum, specialtyController.createSpecialty); // Crear especialidad (admin)
  router.put('/specialties/:id', authJwtForum, specialtyController.updateSpecialty); // Actualizar especialidad (admin)
  router.delete('/specialties/:id', authJwtForum, specialtyController.deleteSpecialty); // Eliminar especialidad (admin)
  router.patch('/specialties/:id/status', authJwtForum, specialtyController.toggleSpecialtyStatus); // Activar/Desactivar (admin)
  router.post('/specialties/reorder', authJwtForum, specialtyController.reorderSpecialties); // Reordenar (admin)

  // ==================== USER ACTIVITY ====================

  // Públicas o semi-públicas
  router.get('/users/:userId/posts', postController.getUserPosts); // Posts de un usuario
  router.get('/users/:userId/responses', responseController.getUserResponses); // Respuestas de un usuario

  return router;
}
