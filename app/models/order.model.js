const { DataTypes, literal } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Order', {
  order_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  customer_id: { type: DataTypes.INTEGER, allowNull: false },
  placed_at: { type: DataTypes.DATE, allowNull: false, defaultValue: literal('CURRENT_TIMESTAMP') },
  status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'new' },
  payment_method: { type: DataTypes.STRING(20), allowNull: false },
}, { tableName: 'shop_order', timestamps: false });
