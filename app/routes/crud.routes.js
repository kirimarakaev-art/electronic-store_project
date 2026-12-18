const { Router } = require('express');
const resources = require('./crud.resources');
const createController = require('../controllers/crud.controller');
const { router: queries } = require('./queries.routes');

const router = Router();
for (const [resource, { model }] of Object.entries(resources)) {
  const controller = createController(model);
  const collection = `/${resource}`;
  const item = collection + model.primaryKeyAttributes.map((key) => `/:${key}`).join('');

  router.route(collection)
    .post(controller.create)
    .get(controller.findAll)
    .delete(controller.deleteAll);

  router.route(item)
    .get(controller.findOne)
    .put(controller.update)
    .delete(controller.delete);
}

router.use(queries);

router.use((error, _request, response, _next) => {
  console.error('API request failed:', error.name);
  response.status(500).json({ message: 'Внутренняя ошибка сервера.' });
});

module.exports = router;
