const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Category', {
  category_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  parent_id: { type: DataTypes.INTEGER, allowNull: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
}, { tableName: 'category', timestamps: false });
