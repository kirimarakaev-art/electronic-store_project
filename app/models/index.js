const { Sequelize } = require('sequelize');
const config = require('../config/db.config');
const defineCategory = require('./category.model');
const defineProduct = require('./product.model');
const defineCustomer = require('./customer.model');
const defineOrder = require('./order.model');
const defineOrderItem = require('./order-item.model');
const definePayment = require('./payment.model');
const defineDelivery = require('./delivery.model');
const defineReferences = require('./references.model');

const sequelize = new Sequelize(config);
const Category = defineCategory(sequelize);
const Product = defineProduct(sequelize);
const Customer = defineCustomer(sequelize);
const Order = defineOrder(sequelize);
const OrderItem = defineOrderItem(sequelize);
const Payment = definePayment(sequelize);
const Delivery = defineDelivery(sequelize);

defineReferences({ Category, Product, Customer, Order, OrderItem, Payment, Delivery });

module.exports = { sequelize, Category, Product, Customer, Order, OrderItem, Payment, Delivery };
