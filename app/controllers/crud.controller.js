const { ForeignKeyConstraintError, UniqueConstraintError, ValidationError } = require('sequelize');

class RequestError extends Error {}

function createController(model) {
  const keys = model.primaryKeyAttributes;
  const attributes = model.getAttributes();

  function recordKey(params) {
    return Object.fromEntries(keys.map((key) => {
      const value = Number(params[key]);
      if (!/^-?\d+$/.test(params[key]) || value < -2147483648 || value > 2147483647) {
        throw new RequestError(`Некорректный идентификатор: ${key}`);
      }
      return [key, value];
    }));
  }

  function recordValues(body, updating = false) {
    if (!body || typeof body !== 'object' || Array.isArray(body) || !Object.keys(body).length) {
      throw new RequestError('Передайте поля записи в теле запроса.');
    }

    for (const [key, value] of Object.entries(body)) {
      if (!Object.hasOwn(attributes, key) || attributes[key].autoIncrement ||
          (updating && attributes[key].primaryKey)) {
        throw new RequestError(`Поле ${key} нельзя записать этим запросом.`);
      }
      if (value !== null && typeof value === 'object') {
        throw new RequestError(`Поле ${key} должно содержать одно значение.`);
      }
    }
    return body;
  }

  function notFound(response) {
    response.status(404).json({ message: 'Запись не найдена.' });
  }

  function handle(operation) {
    return async (request, response, next) => {
      try {
        await operation(request, response);
      } catch (error) {
        const code = error.parent?.code;
        if (error instanceof ForeignKeyConstraintError || error instanceof UniqueConstraintError) {
          return response.status(409).json({ message: 'Операция конфликтует с существующими данными или связями.' });
        }
        if (error instanceof RequestError) {
          return response.status(400).json({ message: error.message });
        }
        if (error instanceof ValidationError || code?.startsWith('22') || ['23502', '23514'].includes(code)) {
          return response.status(400).json({ message: 'Значения полей не соответствуют требованиям таблицы.' });
        }
        next(error);
      }
    };
  }

  return {
    create: handle(async (request, response) => {
      const record = await model.create(recordValues(request.body));
      response.status(201).json(record);
    }),

    findAll: handle(async (_request, response) => {
      const records = await model.findAll({ order: keys.map((key) => [key, 'ASC']) });
      response.json(records);
    }),

    findOne: handle(async (request, response) => {
      const record = await model.findOne({ where: recordKey(request.params) });
      return record ? response.json(record) : notFound(response);
    }),

    update: handle(async (request, response) => {
      const where = recordKey(request.params);
      const [count, records] = await model.update(recordValues(request.body, true), { where, returning: true });
      return count ? response.json(records[0]) : notFound(response);
    }),

    delete: handle(async (request, response) => {
      const deleted = await model.destroy({ where: recordKey(request.params) });
      return deleted ? response.status(204).end() : notFound(response);
    }),

    deleteAll: handle(async (_request, response) => {
      const deleted = await model.destroy({ where: {} });
      response.json({ deleted });
    }),
  };
}

module.exports = createController;
