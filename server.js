require('dotenv').config();

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./app/docs/openapi');
const { sequelize, Product } = require('./app/models');
const crudRoutes = require('./app/routes/crud.routes');

const app = express();
const port = Number(process.env.PORT || 8080);

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:8081' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * @openapi
 * /:
 *   get:
 *     tags: [Сервис]
 *     operationId: getWelcome
 *     summary: Получить приветствие сервера
 *     responses:
 *       '200':
 *         description: Приветствие.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [message]
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Интернет-магазин электроники
 */
app.get('/', (_request, response) => {
  response.json({ message: 'Интернет-магазин электроники' });
});

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Сервис]
 *     operationId: getHealth
 *     summary: Проверить подключение к PostgreSQL
 *     responses:
 *       '200':
 *         description: База данных доступна.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [database]
 *               properties:
 *                 database:
 *                   type: string
 *                   enum: [ok]
 *       '503':
 *         description: База данных недоступна.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [database]
 *               properties:
 *                 database:
 *                   type: string
 *                   enum: [unavailable]
 */
app.get('/health', async (_request, response) => {
  try {
    await Product.count();
    response.json({ database: 'ok' });
  } catch {
    response.status(503).json({ database: 'unavailable' });
  }
});

app.get('/api-docs/openapi.json', (_request, response) => response.json(openapi));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(null, {
  customSiteTitle: 'API интернет-магазина электроники',
  swaggerOptions: { url: '/api-docs/openapi.json', validatorUrl: null },
}));

app.use('/api', crudRoutes);

async function start() {
  await sequelize.authenticate();
  // PostgreSQL creates the schema from db/01-schema.sql on first startup.
  const models = Object.values(sequelize.models);
  await Promise.all(models.map((model) => model.findOne({ raw: true })));
  console.log('PostgreSQL connected. Models checked:', models.length);
  const server = app.listen(port, '0.0.0.0', () => {
    console.log('Server is listening on port', port);
  });
  server.on('error', (error) => {
    console.error('HTTP startup failed:', error.message);
    process.exit(1);
  });
}

start().catch((error) => {
  console.error('Startup failed:', error.message);
  process.exit(1);
});
