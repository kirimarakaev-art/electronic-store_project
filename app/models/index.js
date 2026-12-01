const { Sequelize } = require('sequelize');
const config = require('../config/db.config');
const defineProduct = require('./product.model');

const sequelize = new Sequelize(config);
const Product = defineProduct(sequelize);

module.exports = { sequelize, Product };
