const { Router } = require('express');
const queries = require('../controllers/queries.controller');

const router = Router();

const routes = [
  {
    path: '/products/:id/category-name', handler: 'getProductCategoryName',
    summary: 'Получить название категории товара', result: 'CategoryName',
  },
  {
    path: '/products/:id/category', handler: 'getProductCategory',
    summary: 'Получить категорию товара', result: 'Category',
  },
  {
    path: '/categories/:id/products', handler: 'listCategoryProducts',
    summary: 'Получить товары категории', result: 'Product', multiple: true,
  },
  {
    path: '/customers/:id/orders', handler: 'listCustomerOrders',
    summary: 'Получить заказы покупателя', result: 'Order', multiple: true,
  },
  {
    path: '/orders/:id/items', handler: 'listOrderItems',
    summary: 'Получить позиции заказа', result: 'OrderItem', multiple: true,
  },
  {
    path: '/orders/:id/payment', handler: 'getOrderPayment',
    summary: 'Получить оплату заказа', result: 'Payment',
  },
  {
    path: '/orders/:id/delivery', handler: 'getOrderDelivery',
    summary: 'Получить доставку заказа', result: 'Delivery',
  },
];

for (const { path, handler } of routes) {
  router.get(path, queries[handler]);
}

module.exports = { router, routes };
