const { Sequelize } = require('sequelize');
const config = require('../config/db.config');
const defineCategory = require('./category.model');
const defineProduct = require('./product.model');
const defineCustomer = require('./customer.model');
const defineOrder = require('./order.model');
const defineOrderItem = require('./order-item.model');
const definePayment = require('./payment.model');
const defineDelivery = require('./delivery.model');

const sequelize = new Sequelize(config);
const Category = defineCategory(sequelize);
const Product = defineProduct(sequelize);
const Customer = defineCustomer(sequelize);
const Order = defineOrder(sequelize);
const OrderItem = defineOrderItem(sequelize);
const Payment = definePayment(sequelize);
const Delivery = defineDelivery(sequelize);

const actions = { onDelete: 'RESTRICT', onUpdate: 'NO ACTION' };

Category.belongsTo(Category, { ...actions, as: 'parent', foreignKey: 'parent_id' });
Category.hasMany(Category, { ...actions, as: 'children', foreignKey: 'parent_id' });
Product.belongsTo(Category, { ...actions, as: 'category', foreignKey: 'category_id' });
Category.hasMany(Product, { ...actions, as: 'products', foreignKey: 'category_id' });

Order.belongsTo(Customer, { ...actions, as: 'customer', foreignKey: 'customer_id' });
Customer.hasMany(Order, { ...actions, as: 'orders', foreignKey: 'customer_id' });
OrderItem.belongsTo(Order, { ...actions, as: 'order', foreignKey: 'order_id' });
Order.hasMany(OrderItem, { ...actions, as: 'items', foreignKey: 'order_id' });
OrderItem.belongsTo(Product, { ...actions, as: 'product', foreignKey: 'product_id' });
Product.hasMany(OrderItem, { ...actions, as: 'orderItems', foreignKey: 'product_id' });

Payment.belongsTo(Order, { ...actions, as: 'order', foreignKey: 'order_id' });
Order.hasOne(Payment, { ...actions, as: 'payment', foreignKey: 'order_id' });
Delivery.belongsTo(Order, { ...actions, as: 'order', foreignKey: 'order_id' });
Order.hasOne(Delivery, { ...actions, as: 'delivery', foreignKey: 'order_id' });

module.exports = { sequelize, Category, Product, Customer, Order, OrderItem, Payment, Delivery };
