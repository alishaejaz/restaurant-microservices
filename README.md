# Dastarkhwan: restaurant ordering on microservices

A MERN app (MongoDB, Express, React, Node.js) split into small services that run, deploy and scale on their own.

```
Browser
   |
frontend (nginx: React site + API gateway) :8080
   |-- /api/auth, /api/users        -> user-service  :5001 -> user_db
   |-- /api/menu, /api/categories   -> menu-service  :5002 -> menu_db
   `-- /api/cart, /api/orders       -> order-service :5003 -> order_db

menu-service  -> user-service   checks that the person is an admin
order-service -> user-service   gets the customer's details, checks admins
order-service -> menu-service   gets current prices and availability
```

All three databases live on one MongoDB server.

## Run it

```bash
docker compose up --build
```

Open http://localhost:8080. A starter menu and an admin account are created automatically.

Local admin: `admin@dastarkhwan.local` / `admin123`. To change it, copy `.env.example` to `.env` **before** the first start. Use your own values on any server other people can reach.

## Run the unit tests

In `frontend` or in any folder under `services`:

```bash
npm ci
npm test
```

Each run writes `reports/junit.xml`, which Jenkins can publish. The tests do not need a database.

## Settings

| Variable | Used by | Meaning |
| --- | --- | --- |
| `MONGO_URI` | all services | MongoDB address, including the database name |
| `JWT_SECRET` | all services | Signs logins. Must be the same in all three |
| `USER_SERVICE_URL` | menu, order, frontend | Address of user-service |
| `MENU_SERVICE_URL` | order, frontend | Address of menu-service |
| `ORDER_SERVICE_URL` | frontend | Address of order-service |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | user | First admin account |
| `SEED_MENU` | menu | Set to `false` to skip the starter menu |

`APP_VERSION` is a Docker build argument. It appears in the site footer and in `/health`.

## Endpoints for operations

Every service has `/health` (is it running), `/ready` (is the database connected) and `/metrics` (Prometheus). The gateway does not expose `/metrics` or `/internal` to the internet.
