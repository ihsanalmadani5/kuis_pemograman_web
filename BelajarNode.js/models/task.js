'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Task extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     		*/
    static associate(models) {
      // 🚀 SELIPAN RELASI: Setiap Task itu miliknya satu User (BelongsTo)
      Task.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user'
      });
    }
  }
  Task.init({
    text: DataTypes.STRING,
    status: DataTypes.STRING
    // Catatan: userId gak perlu ditulis manual di Task.init karena otomatis diurus via associate & migration!
  }, {
    sequelize,
    modelName: 'Task',
  });
  return Task;
};