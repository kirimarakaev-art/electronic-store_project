const { QueryTypes } = require('sequelize');
const { sequelize, Category, Product, Order, OrderItem, Payment, Delivery } = require('../models');

function select(sql, { model, single = false } = {}) {
  return async (request, response, next) => {
    const id = Number(request.params.id);
    if (!/^-?\d+$/.test(request.params.id) || id < -2147483648 || id > 2147483647) {
      return response.status(400).json({ message: 'Некорректный идентификатор.' });
    }

    try {
      const rows = await sequelize.query(sql, {
        replacements: { id },
        type: QueryTypes.SELECT,
        model,
        mapToModel: Boolean(model),
      });

      if (!single) return response.json(rows);

      const [record] = rows;
      return record
        ? response.json(record)
        : response.status(404).json({ message: 'Запись не найдена.' });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = {
  getProductCategoryName: select(
    `SELECT category.name
     FROM product
     JOIN category ON category.category_id = product.category_id
     WHERE product.product_id = :id`,
    { single: true },
  ),

  getProductCategory: select(
    `SELECT category.*
     FROM product
     JOIN category ON category.category_id = product.category_id
     WHERE product.product_id = :id`,
    { model: Category, single: true },
  ),

  listCategoryProducts: select(
    `SELECT product.* FROM product
     WHERE category_id = :id
     ORDER BY product_id`,
    { model: Product },
  ),

  listCustomerOrders: select(
    `SELECT shop_order.* FROM shop_order
     WHERE customer_id = :id
     ORDER BY placed_at DESC, order_id DESC`,
    { model: Order },
  ),

  listOrderItems: select(
    `SELECT order_item.* FROM order_item
     WHERE order_id = :id
     ORDER BY product_id`,
    { model: OrderItem },
  ),

  getOrderPayment: select(
    'SELECT payment.* FROM payment WHERE order_id = :id',
    { model: Payment, single: true },
  ),

  getOrderDelivery: select(
    'SELECT delivery.* FROM delivery WHERE order_id = :id',
    { model: Delivery, single: true },
  ),
};
