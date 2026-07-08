'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    return queryInterface.bulkInsert('Tasks', [
      {
        text: 'Belajar Konsep Database Persistence',
        status: 'todo',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        text: 'Eksperimen Migrasi Pake Sequelize ORM',
        status: 'doing',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        text: 'Nyalain XAMPP dan Cek Localhost Admin',
        status: 'done',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down (queryInterface, Sequelize) {
    return queryInterface.bulkDelete('Tasks', null, {});
  }
};