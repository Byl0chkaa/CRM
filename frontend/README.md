# CRM — Programming School

CRM for processing student course applications (orders): table with filters, sorting and pagination,
comments, order editing, Excel export, and an admin panel for managing managers.

**Stack and versions**

| Layer            | Technology                                                                                                  |
|:-----------------|:------------------------------------------------------------------------------------------------------------|
| Backend          | Python 3.13, Django 6.0, Django REST Framework 3.17, SimpleJWT, django-filter, openpyxl, drf-yasg (Swagger) |
| Frontend         | Node 20, React 19, react-router-dom 7, axios (Create React App 5)                                           |
| Database         | MySQL 8.0 (cloud, e.g. AWS RDS)                                                                             |
| Cache            | Redis (blacklist of logged-out access tokens)                                                               |
| Infrastructure   | Docker + Docker Compose v2, nginx                                                                           |

Everything runs in Docker, so nothing except Docker has to be installed on your machine.

## Why MySQL only (no MongoDB)

The data is relational: orders belong to groups and managers, comments belong to orders and users.
Filtering, sorting by related columns, per-manager statistics and foreign keys are natural in SQL, and
one database keeps the project simple. A second database (MongoDB) would add infrastructure and
synchronisation problems without giving anything this project needs, so it is not used.

## Quick start

### 1. Requirements
- Docker Desktop (or Docker Engine) with Docker Compose v2: `docker --version`, `docker compose version`
- Git
- A cloud MySQL 8 database reachable from your machine (see step 3)

### 2. Clone and configure
```bash
git clone <repository-url>
cd CRM-master
cp .env.example .env
```
Open `.env` and fill it in:

| Variable                       | Meaning                                           |
|:-------------------------------|:--------------------------------------------------|
| `SECRET_KEY`                   | any long random string (Django secret key)        |
| `DEBUG`                        | `True` for local run                              |
| `MYSQL_HOST`                   | host of your cloud database                       |
| `MYSQL_PORT`                   | usually `3306`                                    |
| `MYSQL_DATABASE`               | database name (create it empty first, see step 3) |
| `MYSQL_USER`, `MYSQL_PASSWORD` | database credentials                              |

Redis needs no configuration (`REDIS_HOST=redis`, `REDIS_PORT=6379` are the defaults).

### 3. Prepare the cloud database
1. Create a MySQL 8 instance (AWS RDS, db4free or any cloud MySQL) and make sure your IP is allowed
   to connect (security group / firewall, port 3306).
2. Create an empty database.

### 4. Start the project
```bash
docker compose up --build
```
On start the backend automatically runs `collectstatic` and `migrate`.
The migrations create all tables **and the default superadmin** (see below).
The first start takes a few minutes: the frontend container runs `npm install`.
Wait until the log shows `Compiled successfully`, then open the site.
All imported orders have no status, which the CRM treats as **New**.

## Where everything is

| What                            | URL                                                         |
|:--------------------------------|:------------------------------------------------------------|
| Site (login page)               | <http://localhost/login> (also <http://localhost/>)         |
| Frontend dev server (direct)    | <http://localhost:3000>                                     |
| API                             | <http://localhost/api/> (also <http://localhost:8000/api/>) |
| **API documentation (Swagger)** | <http://localhost/api/doc/>                                 |

Default superadmin (created by migration `user.0002_create_default_superadmin`):

- email: `admin@gmail.com`
- password: `admin`

Change this password for any real deployment.

## API documentation and Postman

- Swagger UI: <http://localhost/api/doc/>. Press **Authorize** and enter `Bearer <access_token>`
  (get the token from `POST /api/auth/login/`).
- Postman collection: `CRM.postman_collection.json` in the repository root. Import it into Postman and set
  the collection variable `host` to `http://localhost/api`.

Main endpoints (prefix `/api`):

| Method     | Path                                              | Description                                                          |
|:-----------|:--------------------------------------------------|:---------------------------------------------------------------------|
| POST       | `/auth/login/`, `/auth/refresh/`, `/auth/logout/` | JWT login, refresh, logout (token is blacklisted)                    |
| GET        | `/auth/me/`                                       | current user                                                         |
| PATCH      | `/auth/activate/<token>/`                         | manager sets a password (activation)                                 |
| POST       | `/auth/recovery/<token>/`                         | manager sets a new password (recovery)                               |
| GET        | `/orders/`                                        | orders list: pagination (`page`, `size`), sorting (`order`), filters |
| PATCH      | `/orders/<id>/edit/`                              | edit an order (only free or own orders)                              |
| GET, POST  | `/orders/<id>/comments/`                          | comments of an order                                                 |
| GET, POST  | `/orders/groups/`                                 | groups                                                               |
| GET        | `/orders/export/`                                 | Excel with the currently filtered orders                             |
| GET        | `/orders/order-statistics/`                       | statistics by status (admin)                                         |
| GET        | `/adminPannel/`                                   | managers with statistics (admin)                                     |
| POST       | `/adminPannel/create/`                            | create a manager (admin)                                             |
| PATCH      | `/adminPannel/<id>/recovery/`                     | activation / password recovery link (admin)                          |
| PATCH      | `/adminPannel/<id>/status/`                       | body `{"is_active": false}` = Ban, `true` = Unban (admin)            |

Errors use the standard DRF format (`{"detail": ...}` or `{"field": [...]}`); the admin recovery and
ban endpoints return `{"error": ...}`.

## How it works (short)

- **Roles:** `admin` and `manager`. There is no public registration: the admin creates managers.
- **Activation / recovery:** the admin presses *Activate* or *Recovery password* on a manager card and gets a
  one-time link (`/activate/<token>` or `/recovery/<token>`, valid 30 minutes). The admin sends the link to
  the manager, who sets a password on that page and then logs in.
- **Orders:** a manager can comment on or edit only a free order or their own one. The first comment assigns the
  order to the manager; setting the status to `New` or empty releases it.
- **Statuses:** `In work`, `New`, `Agreed`, `Disagreed`, `Dubbing`. Note: the spec calls them
  `Agree`/`Disagree`; this project deliberately uses `Agreed`/`Disagreed` everywhere (database, API, UI).
- **Sorting:** clicking a column header cycles ascending → descending → no sorting.
- **Filters, page and sorting live in the URL**, so a page can be reloaded or shared.

## Troubleshooting

- **502 Bad Gateway on `http://localhost/`** — the frontend is still installing/compiling. Wait for
  `Compiled successfully` in `docker compose logs -f frontend`, then `docker compose restart web`.
- **Backend cannot connect to the database** — check `MYSQL_*` in `.env` and that your IP is allowed in the
  cloud database firewall / security group.
- **Frontend does not pick up file changes** — polling is already enabled
  (`CHOKIDAR_USEPOLLING`, `WATCHPACK_POLLING`); restart the `frontend` container if needed.