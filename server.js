require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { sequelize, Product } = require('./app/models');

const app = express();
const port = Number(process.env.PORT || 8080);

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:8081' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (_request, response) => {
  response.json({ message: 'Интернет-магазин электроники' });
});

app.get('/health', async (_request, response) => {
  try {
    await Product.count();
    response.json({ database: 'ok' });
  } catch {
    response.status(503).json({ database: 'unavailable' });
  }
});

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
