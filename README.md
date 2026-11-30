# Z-Prefix CRUD Inventory App

A full-stack inventory management web application with role-based access control. Visitors can browse all inventory items and inspect full item details in read-only mode, registered users can create accounts and manage their own inventory or browse all items, and an Inventory Manager has full administrative visibility and control across all users.

## Quick Start (Docker Compose)

From the root directory, build and start all services (`db`, `api`, and `frontend`):

```bash
docker compose up --build
```

- The `api` container automatically waits for PostgreSQL 18 to become healthy, runs `knex migrate:latest` and `knex seed:run`, and starts the backend on `http://localhost:8080`.
- Open the frontend in your browser at **`http://localhost:5173`**.

*(To stop all containers when finished, run `docker compose down`.)*

## Instructor Testing & Login Guide

All user stories and permission levels can be tested using the workflows below:

### 1. Public View (Logged Out Visitor)
- Open `http://localhost:5173` without logging in.
- **Expected Behavior:**
  - Displays all seeded inventory items in **read-only mode** with no **Add**, **Edit**, or **Delete** buttons.
  - Item descriptions longer than 100 characters are truncated with `...`.
  - Clicking any item opens the **Item Detail Modal** showing the full, untruncated description, quantity, and owner.

### 2. Account Creation (Sign Up)
- Click **Sign Up** in the header and submit a first name, last name, unique username, and password.
- **Expected Behavior:** Creates the new user in PostgreSQL (`POST /users`), logs the user in automatically, and redirects to their empty **My Inventory** view.

### 3. Standard User View (`skyline`)
- Click **Log In** and enter:
  - **Username:** `skyline`
  - **Password:** `test`
- **Expected Behavior:**
  - Automatically opens **My Inventory**, showing only items owned by Brian O'Conner (`skyline`) (initially *Nissan Skyline GT-R R34*).
  - Supports **Add New Item** (auto-assigned to the logged-in user), **Edit**, and **Delete** on owned items.
  - Clicking **All Items** displays every user's inventory while restricting **Edit** and **Delete** buttons strictly to items owned by `skyline`.

### 4. Inventory Manager View (`manager`)
- Log out, click **Log In**, and enter:
  - **Username:** `manager`
  - **Password:** `test`
- **Expected Behavior:**
  - Opens **My Inventory** on login and switches to **All Items** to view every item across all users.
  - Has full **Add**, **Edit**, and **Delete** permissions across all items, including the ability to assign or reassign item owners.

*(All other seeded accounts—`eclipse`, `undercover`, `cyber`, `cigar`, `evo`, `rx7`, `rx8`, `350z`, and `silvia`—also use the password `test`.)*

## Features

- **Authentication & Registration:** Create new accounts (`Sign Up`) or log in with existing credentials (`Log In`) persisted across page refreshes.
- **Role-Based Access Control (RBAC):** Read-only public visitor view, owner-scoped standard user permissions, and global Inventory Manager privileges.
- **Inventory View Filtering:** Toggle seamlessly between **My Inventory** (default on login) and **All Items**.
- **100-Character Truncation & Single-Item View:** List cards truncate long descriptions at 100 characters with `...`; clicking any item opens a modal with complete item details.
- **Full CRUD Management:** Create, read, update (`PATCH`), and delete items via modal interfaces with real-time UI updates and error handling.

## Tech Stack

- **Frontend:** React 18, React Router v7, Vite 5, CSS
- **Backend:** Node.js (ES Modules), Express 5, Knex.js, CORS
- **Database:** PostgreSQL 18 (`pg`)
- **Containerization:** Docker & Docker Compose (`db`, `api`, `frontend`)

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
│       ├── components/     # CreateItemModal, EditItemModal, ItemDetailModal, LoginModal, RegisterModal
│       └── App.jsx         # Main inventory view, RBAC filtering, and state management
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
| `POST` | `/users` | Register a new user (`f_name`, `l_name`, `username`, `password` required) |
| `PATCH` | `/users/:id` | Update one or more user fields (`f_name`, `l_name`, `username`, `password`) |
| `DELETE` | `/users/:id` | Delete a user by ID (`ON DELETE CASCADE` removes associated items) |
