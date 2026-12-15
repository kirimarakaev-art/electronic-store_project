const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('OrderItem', {
  order_id: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
  product_id: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
  quantity: { type: DataTypes.INTEGER, allowNull: false },
  unit_price: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
}, { tableName: 'order_item', timestamps: false });
