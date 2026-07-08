'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Tasks', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      text: {
        type: Sequelize.STRING
      },
      status: {
        type: Sequelize.STRING
      },
      // 🚀 DI SINI KITA SELIPKAN FOREIGN KEY USER-NYA, BROK!
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Users', // Menghubungkan ke nama tabel database 'Users'
          key: 'id'       // Target kolom penghubungnya
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE' // Kalau User dihapus, semua task miliknya otomatis ikut kehapus
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Tasks');
  }
};