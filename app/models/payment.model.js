const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define('Payment', {
  order_id: { type: DataTypes.INTEGER, primaryKey: true, allowNull: false },
  paid_at: { type: DataTypes.DATE, allowNull: false },
  amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
}, { tableName: 'payment', timestamps: false });
