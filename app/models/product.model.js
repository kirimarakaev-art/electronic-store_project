const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Product', {
  product_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  category_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(150), allowNull: false },
  manufacturer: { type: DataTypes.STRING(100), allowNull: false },
  specifications: { type: DataTypes.TEXT, allowNull: true },
  current_price: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  stock_qty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: 'product', timestamps: false });
