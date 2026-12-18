# Интернет-магазин электроники

**REST API для управления каталогом, покупателями и заказами.**

Учебный проект по дисциплине «Базы данных». Он позволяет вести каталог электроники с вложенными категориями, хранить покупателей и оформлять заказы с позициями, оплатой и доставкой. Через Swagger UI можно посмотреть параметры методов и отправить запрос к локальному серверу.

Автор — Аракаев Керим Аединович, группа И-3-25. Проект объединяет ЛР № 8–14 и использует схему базы из ЛР № 7.

**7 таблиц** · **51 операция API** · **OpenAPI 3.0.3**

[Запуск](#запуск) · [Примеры API](#использование-api) · [Документация](#документация) · [Схема базы](#связи-в-базе-данных) · [Структура проекта](#структура-проекта)

![Архитектура API — клиент, Express, Sequelize и PostgreSQL в Docker Compose](docs/images/architecture.png)

## Возможности

- Каталог товаров и иерархия категорий.
- Регистрация покупателей, управление заказами и их позициями.
- Хранение информации об оплате и доставке.
- CRUD для всех семи сущностей и семь дополнительных SQL-запросов.
- Интерактивная документация с возможностью выполнить запрос в Swagger UI.

## Запуск

Понадобятся Git и запущенный Docker с командой `docker compose`. Node.js, npm и PostgreSQL работают в контейнерах.

```bash
git clone https://github.com/kirimarakaev-art/electronic-store_project.git
cd electronic-store_project
cp -n .env.example .env
```

Откройте `.env` и заполните `POSTGRES_PASSWORD` своим локальным паролем. Затем выполните команды из корня проекта.

```bash
docker compose up -d --build --wait
docker compose ps
curl -fsS http://127.0.0.1:6868/health
```

Контейнеры `app` и `postgresdb` должны запуститься, а проверка базы должна вернуть `{"database":"ok"}`. Если локальные порты заняты, укажите свободные `APP_HOST_PORT` и `POSTGRES_HOST_PORT` в `.env` и используйте их в адресах запросов и подключения.

Для pgAdmin укажите хост `127.0.0.1`, порт `5433` по умолчанию и значения `POSTGRES_DB`, `POSTGRES_USER` и `POSTGRES_PASSWORD` из `.env`. В сети Docker приложение обращается к `postgresdb:5432`.

Команда `docker compose stop` останавливает сервисы с сохранением именованного тома PostgreSQL. [Скрипт создания таблиц](db/01-schema.sql) выполняется при первом запуске с пустым томом.

## Использование API

Получите список товаров. На новой базе сервер вернёт пустой массив `[]`.

```bash
curl -fsS http://127.0.0.1:6868/api/products
```

Создайте категорию. Ответ `201 Created` содержит её `category_id`.

```bash
curl -fsS -X POST http://127.0.0.1:6868/api/categories \
  -H 'Content-Type: application/json' \
  -d '{"name":"Периферия"}'
```

Подставьте полученный `category_id` в тело запроса на создание товара. В примере используется `1`. Ответ содержит `product_id`.

```bash
curl -fsS -X POST http://127.0.0.1:6868/api/products \
  -H 'Content-Type: application/json' \
  -d '{"category_id":1,"name":"Клавиатура","manufacturer":"Демо","current_price":"1790.00"}'
```

Получите название категории товара. Замените `1` в адресе на полученный `product_id`. Для этого примера ответ будет `{"name":"Периферия"}`.

```bash
curl -fsS http://127.0.0.1:6868/api/products/1/category-name
```

## Документация

| Раздел | Адрес |
| --- | --- |
| Swagger UI | [Открыть документацию](http://127.0.0.1:6868/api-docs/) |
| OpenAPI | [JSON для импорта в Postman](http://127.0.0.1:6868/api-docs/openapi.json) |
| Проверка подключения | [GET /health](http://127.0.0.1:6868/health) |

Для каждой сущности доступны методы GET, POST, PUT и DELETE. В Swagger UI описаны все параметры, тела запросов и коды ответов.

| Ресурс | Базовый маршрут |
| --- | --- |
| Категории | `/api/categories` |
| Товары | `/api/products` |
| Покупатели | `/api/customers` |
| Заказы | `/api/orders` |
| Позиции заказа | `/api/order-items` |
| Оплата | `/api/payments` |
| Доставка | `/api/deliveries` |

### Связи в базе данных

Позиция заказа связывает товар с заказом и использует составной ключ `(order_id, product_id)`. Поле `order_id` в оплате и доставке служит одновременно первичным и внешним ключом. У заказа может быть одна запись оплаты и одна запись доставки.

![ER-диаграмма семи таблиц интернет-магазина с первичными и внешними ключами](docs/images/database-schema.png)

## Структура проекта

```text
electronic-store_project/
├── app/
│   ├── config/         # подключение к PostgreSQL
│   ├── models/         # модели Sequelize и связи
│   ├── controllers/    # CRUD и SQL-запросы
│   ├── routes/         # маршруты Express
│   └── docs/           # генерация OpenAPI
├── db/
│   └── 01-schema.sql   # таблицы и ограничения
├── docs/images/       # архитектура и ER-диаграмма
├── server.js
├── Dockerfile
├── docker-compose.yml
└── README.md
```

Исходный SQL находится в [db/01-schema.sql](db/01-schema.sql), а связи ORM — в [references.model.js](app/models/references.model.js).

## Вклад в проект

Для предложения или сообщения об ошибке откройте [Issue](https://github.com/kirimarakaev-art/electronic-store_project/issues). Для изменений создайте отдельную ветку, проверьте затронутые запросы и приложите к Pull Request шаги проверки.

## Лицензия

Отдельный файл лицензии пока отсутствует. По вопросам использования кода обращайтесь к автору.

## Контакты

[Керим Аракаев на GitHub](https://github.com/kirimarakaev-art)

## Благодарности

Проект использует [Node.js](https://nodejs.org/), [Express](https://expressjs.com/), [PostgreSQL](https://www.postgresql.org/), [Sequelize](https://sequelize.org/), [Docker](https://www.docker.com/) и [Swagger UI](https://swagger.io/tools/swagger-ui/).
