<p align="center">
  <a href="http://nestjs.com/" target="blank">
    <img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" />
  </a>
</p>

<p align="center">
A secure, scalable Task Manager API built with NestJS, PostgreSQL, JWT authentication, Argon2 password hashing, Arcjet security protection, and role-based access control.
</p>

---

# 📌 Features

## 🔐 Authentication System
- User registration and login
- JWT-based authentication
- Secure password hashing with Argon2
- Token-based session handling

## 👤 User Management
- Get current user profile (`/users/me`)
- Update own profile
- Admin can manage all users

## 🧠 Task Management
- Create tasks
- Get personal tasks
- Get all tasks (admin only)
- Filter tasks
- Update task status
- Delete tasks

## 👑 Role-Based Access Control (RBAC)
- USER role: access own data only
- ADMIN role: full system control
- Secure role validation from JWT payload

## 🛡 Security System
- JWT Authentication Guard (Passport Strategy)
- Roles Guard (ADMIN protection)
- Global Validation Pipe (whitelist enabled)
- Request logging middleware
- Response transformation interceptor
- Arcjet protection:
  - Bot detection
  - Rate limiting
  - Abuse filtering
  - VPN/Tor detection
  - Sensitive data protection

## ⚙️ System Architecture
- Modular NestJS architecture
- PostgreSQL with TypeORM
- Centralized configuration system
- Clean separation of controllers, services, guards, middleware, interceptors, and modules

## 📚 API Documentation (Swagger)
- Swagger UI available at: `/api`
- Auto-generated OpenAPI documentation
- Test all endpoints directly from browser
- JWT authentication support inside Swagger (Authorize button)
- Request/response schemas generated from DTOs

---

# 🧱 Tech Stack

- **Framework:** NestJS
- **Database:** PostgreSQL
- **ORM:** TypeORM
- **Authentication:** JWT (Passport Strategy)
- **Hashing:** Argon2 (password hashing)
- **Security Guard:** Arcjet Security Layer
- **Validation:** Class Validator / Transformer
- **API Docs:** Swagger (OpenAPI)

---

# 🔑 Environment Variables

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=your_password
DATABASE_NAME=task_manager

JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=1d

ARCJET_KEY=your_arcjet_key
ARCJET_MODE=LIVE
```
---

# 🚀 How to Run, Setup, and Configure

Follow these structural steps sequentially to boot up the application lifecycle.

### ⚠️ Pre-requisite Notes
- Ensure your **PostgreSQL** database service is fully running before starting the NestJS project backend.
- Verify that your local `.env` file matches your local environment specifications exactly.
- Admin roles are protected and cannot be assigned through user-facing registration endpoints; they must be initialized manually in the database profile layer.

### 1. Installation
Pull down the project dependencies from the package registry:
```bash
npm install
```

### 2. Configuration After `.env` Deployment
Ensure your database parameters in `.env` mirror an active database instance inside PostgreSQL. If needed, create the target database manually inside Postgres:
```sql
CREATE DATABASE task_manager;
```

### 3. Execution Commands
Run the application using the environment lifecycle script suited to your target deployment:

```bash
# Development Mode (With active file-watching auto-reload)
npm run start:dev

# Standard Execution Mode
npm run start

# Production Ready Mode
npm run start:prod
```

---

# 🧠 Admin Setup (Database Layer Access Control)

To elevate a target user profile to possess global system permissions, bypass client execution and assign the `ADMIN` state flags directly inside your PostgreSQL instance:

```sql
-- Target a specific test user profile
UPDATE users
SET role = 'ADMIN'
WHERE email = 'john@test.com';

-- Elevate any alternative specified user profile
UPDATE users
SET role = 'ADMIN'
WHERE email = 'your@email.com';
```

---

# 🔐 Authorization & Endpoint Interaction

All runtime routes protected by the `JwtAuthGuard` or `RolesGuard` expect a valid authorization signature passed securely inside the HTTP request metadata envelope. 

Configure your API clients (such as Postman, Insomnia, or frontend fetch routines) to pass credentials via the following header format:

```http
Authorization: Bearer <your_jwt_token>
```

---

# 🔗 Local API Documentation Access

When the application is running locally in development mode (`npm run start:dev`), you can explore, interact with, and execute test requests against all API endpoints via the Swagger interactive UI panel.

- **Local Swagger Gateway URL:** [http://localhost/api](http://localhost/api)