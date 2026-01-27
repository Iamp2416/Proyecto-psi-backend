'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    const specialties = [
      {
        name: 'Ética y Legal',
        slug: 'etica-y-legal',
        icon: 'scale-balance',
        description: 'Discusión sobre aspectos éticos y legales en la práctica psicológica, código deontológico, y manejo de dilemas éticos.',
        is_active: true,
        display_order: 1,
        created_at: now,
        updated_at: now
      },
      {
        name: 'Casos Clínicos',
        slug: 'casos-clinicos',
        icon: 'clipboard-medical',
        description: 'Análisis y discusión de casos clínicos, diagnóstico diferencial, y estrategias de intervención.',
        is_active: true,
        display_order: 2,
        created_at: now,
        updated_at: now
      },
      {
        name: 'Neuropsicología',
        slug: 'neuropsicologia',
        icon: 'brain',
        description: 'Evaluación neuropsicológica, rehabilitación cognitiva, y trastornos neurológicos.',
        is_active: true,
        display_order: 3,
        created_at: now,
        updated_at: now
      },
      {
        name: 'Terapia Familiar',
        slug: 'terapia-familiar',
        icon: 'users',
        description: 'Intervenciones sistémicas, dinámicas familiares, y terapia de pareja.',
        is_active: true,
        display_order: 4,
        created_at: now,
        updated_at: now
      },
      {
        name: 'Infantil y Juvenil',
        slug: 'infantil-juvenil',
        icon: 'child',
        description: 'Psicología del desarrollo, problemas de conducta, y trastornos en niños y adolescentes.',
        is_active: true,
        display_order: 5,
        created_at: now,
        updated_at: now
      }
    ];

    await queryInterface.bulkInsert('Specialties', specialties);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Specialties', null, {});
  }
};
