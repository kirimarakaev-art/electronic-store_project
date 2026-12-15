const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Delivery', {
  order_id: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
  delivery_method: { type: DataTypes.STRING(20), allowNull: false },
  address: { type: DataTypes.STRING(256), allowNull: true },
  pickup_point: { type: DataTypes.STRING(150), allowNull: true },
  tracking_number: { type: DataTypes.STRING(64), allowNull: true },
  dispatched_at: { type: DataTypes.DATE, allowNull: true },
  received_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'delivery', timestamps: false });
