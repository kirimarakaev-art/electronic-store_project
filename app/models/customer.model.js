const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Customer', {
  customer_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  full_name: { type: DataTypes.STRING(150), allowNull: false },
  email: { type: DataTypes.STRING(254), allowNull: false, unique: true },
}, { tableName: 'customer', timestamps: false });
