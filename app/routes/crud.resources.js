const { Category, Product, Customer, Order, OrderItem, Payment, Delivery } = require('../models');

module.exports = {
  categories: { model: Category, tag: 'Категории' },
  products: { model: Product, tag: 'Товары' },
  customers: { model: Customer, tag: 'Покупатели' },
  orders: { model: Order, tag: 'Заказы' },
  'order-items': { model: OrderItem, tag: 'Позиции заказа' },
  payments: { model: Payment, tag: 'Оплата' },
  deliveries: { model: Delivery, tag: 'Доставка' },
};
