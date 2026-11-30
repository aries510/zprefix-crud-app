# Z-Prefix CRUD Inventory App

A full-stack inventory management web application with role-based access control. Public visitors can browse inventory items in read-only mode, standard users can manage only the items they own, and an Inventory Manager can view, create, edit, and delete items across all users.

## Quick Start (Docker Compose)

From the root directory, build and start all services (`db`, `api`, and `frontend`):

```bash
docker compose up --build
```

- The `api` container automatically waits for PostgreSQL 18 to become ready, runs `knex migrate:latest` and `knex seed:run`, and starts the backend on `http://localhost:8080`.
- Open the frontend in your browser at **`http://localhost:5173`**.

*(To stop all containers when finished, run `docker compose down`.)*

## Instructor Testing & Login Guide

Please test all three permission levels using the credentials below:

### 1. Public View (Logged Out)
- Open `http://localhost:5173` without logging in.
- **Expected Behavior:** Displays all seeded inventory items and owner details in **read-only mode**. No **Add**, **Edit**, or **Delete** buttons are visible.

### 2. Inventory Manager View
- Click **Log In** and enter:
  - **Username:** `manager`
  - **Password:** `test`
- **Expected Behavior:** Displays **all inventory items** across all users, with full **Add New Item**, **Edit**, and **Delete** permissions, plus the ability to assign or reassign item owners.

### 3. Standard User View
- Log out of the manager account, click **Log In**, and enter:
  - **Username:** `skyline`
  - **Password:** `test`
- **Expected Behavior:** Displays **only the items owned by Brian O'Conner (`skyline`)** (initially *Nissan Skyline GT-R R34*). You can **Add**, **Edit**, and **Delete** items belonging to `skyline`, and any newly created items are automatically assigned to `skyline`.

*(All other seeded accounts—`eclipse`, `undercover`, `cyber`, `cigar`, `evo`, `rx7`, `rx8`, `350z`, and `silvia`—also use the password `test`.)*

## Features

- **Role-Based Access Control (RBAC):** Distinct read-only public view, owner-scoped standard user view, and global Inventory Manager view.
- **Full CRUD Inventory Management:** Create, read, update (`PATCH`), and delete inventory items via modal forms with validation and error handling.
- **User Lookup & Auto-Creation:** Autocomplete (`datalist`) for existing users and automatic user creation when the Inventory Manager enters a new first and last name.

## Tech Stack

- **Frontend:** React 18, React Router v7, Vite 5, CSS
- **Backend:** Node.js (ES Modules), Express 5, Knex.js, CORS
- **Database:** PostgreSQL 18 (`pg`)
- **Containerization:** Docker & Docker Compose

## Project Structure

```text
├── backend/                # Express 5 + Knex REST API (port 8080)
│   ├── migrations/         # Knex database schema migrations (users & items)
│   ├── routes/
│   │   ├── items.js        # /items CRUD endpoints
│   │   └── users.js        # /users CRUD & /users/login authentication
│   ├── seeds/              # Database seed data (users & initial inventory)
│   ├── knexfile.js         # Knex PostgreSQL configuration
│   └── server.js           # API entry point (CORS enabled for localhost:5173)
├── frontend/               # React + Vite client (port 5173)
│   └── src/
├── docker-compose.yml      # Multi-container orchestration (db, api, frontend)
└── README.md
```

## Alternative: Local Setup Without Docker

If running locally without Docker, ensure PostgreSQL is running on port `5432` with user `zprefix`, password `inventory`, and database `zprefix_inventory` (or set `DATABASE_URL`):

1. **Backend:**
   ```bash
   cd backend
   npm install
   npx knex migrate:latest
   npx knex seed:run
   npm run dev
   ```
2. **Frontend (in a second terminal):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## API Endpoints

### Items (`/items`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/items` | Retrieve all inventory items joined with owner details |
| `GET` | `/items/:id` | Retrieve a single inventory item by ID |
| `POST` | `/items` | Create a new inventory item (`user_id` and `name` required) |
| `PATCH` | `/items/:id` | Update one or more fields (`user_id`, `name`, `description`, `qty`) |
| `DELETE` | `/items/:id` | Delete an inventory item by ID |

### Users & Authentication (`/users`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/users/login` | Authenticate user credentials (`username`, `password`) and return role status |
| `GET` | `/users` | Retrieve all registered users |
| `GET` | `/users/:id` | Retrieve a single user by ID |
| `POST` | `/users` | Create a new user (`f_name`, `l_name`, `username`, `password` required) |
| `PATCH` | `/users/:id` | Update one or more user fields (`f_name`, `l_name`, `username`, `password`) |
| `DELETE` | `/users/:id` | Delete a user by ID (`ON DELETE CASCADE` removes associated items) |
