const { resolve } = require('node:path');
const swaggerJsdoc = require('swagger-jsdoc');
const resources = require('../routes/crud.resources');
const { routes: queryRoutes } = require('../routes/queries.routes');

const reference = (name) => ({ $ref: `#/components/schemas/${name}` });
const list = (items) => ({ type: 'array', items });
const json = (schema) => ({ 'application/json': { schema } });
const response = (description, schema) => ({ description, content: json(schema) });
const message = (example) => ({
  type: 'object',
  required: ['message'],
  properties: { message: { type: 'string', example } },
});

const errors = {
  400: response('Некорректный идентификатор или поля записи.', reference('Error')),
  404: response('Запись не найдена.', reference('Error')),
  409: response('Нарушена уникальность или ограничение внешнего ключа.', reference('Error')),
  500: response('Ошибка сервера.', reference('Error')),
};

const pathParameters = (keys) => keys.map((name) => ({
  name,
  in: 'path',
  required: true,
  description: name === 'id' ? 'Идентификатор записи' : `Поле ключа ${name}`,
  schema: { type: 'integer', format: 'int32' },
  example: 1,
}));

const examples = {
  category_id: 1, product_id: 1, customer_id: 1, order_id: 1, parent_id: null,
  manufacturer: 'Демо', specifications: 'USB', current_price: '1790.00',
  stock_qty: 5, full_name: 'Тестовый покупатель', email: 'buyer@example.invalid',
  placed_at: '2026-12-16T10:00:00Z', status: 'new', payment_method: 'online',
  quantity: 1, unit_price: '1790.00', amount: '1790.00',
  paid_at: '2026-12-16T10:00:00Z', delivery_method: 'pickup', pickup_point: 'Пункт выдачи № 1',
};
const enumFields = {
  status: ['new', 'paid', 'shipped', 'completed', 'cancelled'],
  payment_method: ['online', 'on_receipt'],
  delivery_method: ['courier', 'pickup'],
};

function fieldSchema(model, name, attribute, input) {
  const example = name === 'name'
    ? (model.name === 'Category' ? 'Периферия' : 'Клавиатура')
    : examples[name];
  let schema;

  switch (attribute.type.key) {
    case 'INTEGER':
      schema = { type: 'integer', format: 'int32' };
      break;
    case 'DECIMAL':
      schema = { type: 'string', description: 'Десятичное число с точностью до двух знаков.' };
      if (input) schema = { oneOf: [schema, { type: 'number' }] };
      break;
    case 'DATE':
      schema = { type: 'string', format: 'date-time' };
      break;
    case 'STRING':
      schema = { type: 'string', maxLength: attribute.type.options.length };
      break;
    case 'TEXT':
      schema = { type: 'string' };
      break;
    default:
      throw new Error(`Unsupported OpenAPI field: ${model.name}.${name}`);
  }
  if (attribute.allowNull === true) schema.nullable = true;
  if (example !== undefined) schema.example = example;
  if (enumFields[name]) schema.enum = enumFields[name];
  if (attribute.autoIncrement) schema.readOnly = true;
  if (name === 'quantity') schema.minimum = 1;
  if (name === 'stock_qty') schema.minimum = 0;
  return schema;
}

function modelSchema(model, mode) {
  const entries = Object.entries(model.getAttributes()).filter(([, attribute]) => (
    mode === 'record' || (!attribute.autoIncrement && (mode !== 'update' || !attribute.primaryKey))
  ));
  const properties = Object.fromEntries(entries.map(([name, attribute]) => [
    name, fieldSchema(model, name, attribute, mode !== 'record'),
  ]));
  const required = entries.filter(([, attribute]) => (
    mode === 'record' || (mode === 'create' && attribute.allowNull === false && attribute.defaultValue === undefined)
  )).map(([name]) => name);

  const schema = { type: 'object', additionalProperties: false, properties };
  if (required.length) schema.required = required;
  if (mode === 'update') schema.minProperties = 1;
  if (model.name === 'Delivery') {
    schema.description = 'Для курьера укажите address. Для самовывоза укажите pickup_point. При изменении способа очистите прежнее поле, передав null.';
  }
  return schema;
}

const requestBody = (name) => ({ required: true, content: json(reference(name)) });
const operation = (tag, operationId, summary, responses, body) => ({
  tags: [tag],
  operationId,
  summary,
  responses: { ...responses, 500: errors[500] },
  ...(body && { requestBody: requestBody(body) }),
});

const paths = {};
const schemas = {
  Error: message('Запись не найдена.'),
  DeleteResult: {
    type: 'object',
    required: ['deleted'],
    properties: { deleted: { type: 'integer', minimum: 0, example: 1 } },
  },
  CategoryName: {
    type: 'object',
    required: ['name'],
    properties: { name: { type: 'string', example: 'Периферия' } },
  },
};

for (const [resource, { model, tag }] of Object.entries(resources)) {
  const name = model.name;
  const collection = `/api/${resource}`;
  const keys = model.primaryKeyAttributes;
  const item = collection + keys.map((key) => `/{${key}}`).join('');
  const record = reference(name);
  const found = response('Запись.', record);
  schemas[name] = modelSchema(model, 'record');
  schemas[`${name}Create`] = modelSchema(model, 'create');
  schemas[`${name}Update`] = modelSchema(model, 'update');

  paths[collection] = {
    get: operation(tag, `list${name}`, 'Получить список записей', { 200: response('Список записей.', list(record)) }),
    post: operation(tag, `create${name}`, 'Создать запись', {
      201: response('Запись создана.', record), 400: errors[400], 409: errors[409],
    }, `${name}Create`),
    delete: {
      ...operation(tag, `deleteAll${name}`, 'Удалить все записи', {
        200: response('Количество удалённых записей.', reference('DeleteResult')), 409: errors[409],
      }),
      description: 'Действие удаляет все записи коллекции. Для проверки используйте тестовую базу.',
    },
  };
  paths[item] = {
    parameters: pathParameters(keys),
    get: operation(tag, `get${name}`, 'Получить запись по ключу', { 200: found, 400: errors[400], 404: errors[404] }),
    put: operation(tag, `update${name}`, 'Обновить переданные поля', {
      200: found, 400: errors[400], 404: errors[404], 409: errors[409],
    }, `${name}Update`),
    delete: operation(tag, `delete${name}`, 'Удалить запись по ключу', {
      204: { description: 'Запись удалена.' }, 400: errors[400], 404: errors[404], 409: errors[409],
    }),
  };
}

for (const { path, handler, summary, result, multiple } of queryRoutes) {
  const record = reference(result);
  paths[`/api${path.replace(':id', '{id}')}`] = {
    parameters: pathParameters(['id']),
    get: operation('Запросы к связанным данным', handler, summary, {
      200: response(multiple ? 'Список связанных записей.' : 'Связанная запись.', multiple ? list(record) : record),
      400: errors[400],
      ...(!multiple && { 404: errors[404] }),
    }),
  };
}

module.exports = swaggerJsdoc({
  failOnErrors: true,
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Интернет-магазин электроники',
      version: '1.0.0',
      description: 'API каталога, покупателей, заказов, оплаты и доставки.',
    },
    servers: [{ url: '/' }],
    paths,
    components: { schemas },
  },
  apis: [resolve(__dirname, '../../server.js')],
});
