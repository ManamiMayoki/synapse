# SYNAPSE — Smart Lab & Hardware Asset Management System

[![MERN Stack](https://img.shields.io/badge/Stack-MERN-1B4332?style=for-the-badge)](https://www.mongodb.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Azure VM](https://img.shields.io/badge/Hosting-Azure%20VM-0078D4?style=for-the-badge&logo=microsoftazure&logoColor=white)](https://azure.microsoft.com/)
[![Cloudflare SSL](https://img.shields.io/badge/Proxy%20%26%20SSL-Cloudflare-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://www.cloudflare.com/)

🔗 **Live Demo:** [https://maorii.me](https://maorii.me)

---

## 📖 Overview

**SYNAPSE** is a full-stack academic laboratory and hardware asset management platform built for Computer Science & Engineering departments. It combines an interactive **3D/2D Digital Twin** of departmental labs with role-based dashboards for **Students**, **Staff**, and **Admins** to track workstation health, manage lab equipment checkouts via QR codes, coordinate exam seating, and triage maintenance tickets in real time.

---

## 📸 Screenshots

| Screen | Preview |
| :--- | :--- |
| **Login** | `![Login Screen](docs/screenshots/login.png)` *(Placeholder — add screenshot)* |
| **Register** | `![Register Screen](docs/screenshots/register.png)` *(Placeholder — add screenshot)* |
| **Student Dashboard** | `![Student Dashboard](docs/screenshots/student-dashboard.png)` *(Placeholder — add screenshot)* |
| **Staff Dashboard** | `![Staff Dashboard](docs/screenshots/staff-dashboard.png)` *(Placeholder — add screenshot)* |
| **Admin Dashboard** | `![Admin Dashboard](docs/screenshots/admin-dashboard.png)` *(Placeholder — add screenshot)* |

---

## ✨ Features

### 👨‍🎓 Student
- Explore interactive **3D Lab Digital Twins** (`Lab 101`, `Lab 201`, `Lab 203`, `Lab 302`) and **2D Floor Plans**.
- Use **Find Free PC** and **Vacant Tracker** to locate operational, unassigned workstations in one click.
- Inspect workstation hardware specifications and submit issue reports/diagnostic notes.
- Browse the hardware inventory catalog and borrow lab equipment (`Arduino`, `Raspberry Pi`, `Oscilloscopes`, etc.) with tracked due dates.

### 🛠️ Staff
- Manage the **Ticket Triage Board** (`Pending` → `In Progress` → `Completed`) with technician diagnostic notes.
- Update workstation status (`Working`, `Needs Repair`, `Fixed`) on the live 3D/2D lab map.
- Register new hardware inventory items, generate **QR asset tags**, and process rapid QR checkouts/returns.
- Configure electronic bench equipment counts (`Breadboards`, `Voltmeters`, `Ammeters`, `Multimeters`, `Oscilloscopes`) in **Lab 101 (EC Lab)** and manage exam seating allocations.

### 🛡️ Admin
- Monitor lab utilization, active incidents, inventory totals, and weekly analytics across all rooms.
- Review predictive hardware failure alerts and risk summaries.
- View the user directory and manage role-based permissions (`Student`, `Staff`, `Admin`).
- Execute randomized exam seating reallocations (automatically excluding `Needs Repair` workstations) or reset room allocations.

### ⚙️ System
- Strict MVC backend architecture in Node.js + Express with Mongoose ODM.
- Automated room, workstation (`128 PCs` per computer lab + `8 benches / 2 PCs` in EC Lab), and inventory seeding on startup.
- Multi-container orchestration with Docker Compose (`mongodb`, `backend`, `frontend`) and Nginx reverse proxy for `/api`.
- CI/CD validation pipeline via GitHub Actions (`.github/workflows/ci-cd.yml`).

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, React Router 6, Three.js, React Three Fiber, Drei, GSAP, Lucide Icons, `qrcode.react` |
| **Backend** | Node.js, Express.js, Mongoose ODM |
| **Database** | MongoDB 6.0 |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `helmet`, `cors`, `express-rate-limit`, `mongo-sanitize` |
| **Containerization** | Docker, Docker Compose, Nginx |
| **Reverse Proxy / SSL** | Cloudflare Proxy + Flexible SSL + Nginx (`/api` upstream proxy) |
| **Hosting** | Microsoft Azure Ubuntu Virtual Machine |

---

## 🗄️ Database Schema

Defined in `server/src/models/`:

1. **`users` (`User.js`)**
   - `name` (`String`, required), `email` (`String`, unique, lowercase), `password` (`String`, bcrypt-hashed, min 6 chars)
   - `role` (`'student' | 'teacher' | 'staff' | 'admin'`, default `'student'`)
   - `studentId` (`String`), `batch` (`String`), `department` (`String`, default `'Computer Science & Engineering'`)
   - `timestamps` (`createdAt`, `updatedAt`)

2. **`rooms` (`Room.js`)**
   - `roomId` (`String`, unique), `roomCode`, `name`, `shortName`, `floor`, `type` (`'ec_lab' | 'computer_lab'`)
   - `rows`, `cols`, `pcsPerSlot`, `totalPcs`, `description`, `accentColor`, `examMode` (`Boolean`)
   - `tables[]` (EC Lab benches: `tableId`, `row`, `col`, `label`, `hasPc`, `pcId`, `equipment` `{ breadboards, resistorKits, voltageMeters, ammeters, multimeters, oscilloscopes, notes }`)

3. **`workstations` (`Workstation.js`)**
   - `pcId` (`String`, unique), `roomId`, `roomName`, `slotRow`, `slotCol`, `slotLabel`, `pcIndex`, `displayId`
   - `status` (`'Working' | 'Needs Repair' | 'Fixed'`, default `'Working'`)
   - `allocatedTo` (`studentId`, `batch`, `tag`, `studentName`, `claimedAt`, `allocationMode`)
   - `notes[]` (`title`, `description`, `previousStatus`, `newStatus`, `reportedBy`, `role`, `createdAt`)
   - `specs` (`cpu`, `gpu`, `ram`, `storage`, `os`, `ipAddress`)

4. **`inventories` (`Inventory.js`)**
   - `itemId` (`String`, unique), `name`, `sku` (`String`, unique)
   - `category` (`'Breadboards' | 'Resistors' | 'Voltage Meters' | 'Ammeters' | 'Multimeters' | 'Oscilloscopes' | 'Microcontrollers' | 'General'`)
   - `totalQty`, `availableQty`, `location`, `benchId`, `specs`, `condition` (`'New' | 'Excellent' | 'Calibrated' | 'Good' | 'Fair' | 'Needs Inspection'`)

---

## 🚀 Local Setup

### Prerequisites
- [Docker](https://www.docker.com/) & Docker Compose v2 (recommended)
- Or [Node.js](https://nodejs.org/) v18+ and local [MongoDB](https://www.mongodb.com/) for manual development

### 1. Clone the Repository
```bash
git clone https://github.com/ManamiMayoki/synapse.git
cd synapse
```

### 2. Run with Docker Compose (Recommended)
```bash
docker compose up -d --build
docker compose ps
```
The frontend Nginx container serves on port `80` (`http://localhost`) and proxies `/api/*` requests internally to `backend:5000`.

### 3. Run Locally Without Docker (Dev Mode)
1. Configure `server/.env` from `server/.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/synapse_db
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRES_IN=7d
   CORS_ORIGIN=http://localhost:5173
   CLIENT_URL=http://localhost:5173
   ```
2. Install dependencies and run both dev servers from the root:
   ```bash
   npm run install:all
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`

---

## 🌐 Production Deployment (Azure VM + Docker + Cloudflare)

1. **Azure Ubuntu VM Setup**
   - Provision an Ubuntu VM on Microsoft Azure and allow inbound HTTP (`80`) and SSH (`22`) in the Azure Network Security Group (keep MongoDB `27017` closed to the public internet).
   - Install Docker Engine and Docker Compose plugin.

2. **Configure VM Secrets & Deploy Containers on Port `80`**
   ```bash
   git clone https://github.com/ManamiMayoki/synapse.git ~/apps/synapse
   cd ~/apps/synapse
   git checkout production
   git pull origin production

   # Create a private .env on the VM (never commit it) with strong generated secrets:
   cat > .env <<EOF
   JWT_SECRET=$(openssl rand -hex 32)
   MONGO_ROOT_USERNAME=synapse_admin
   MONGO_ROOT_PASSWORD=$(openssl rand -hex 24)
   CORS_ORIGIN=https://maorii.me
   SEED_ADMIN_PASSWORD=<strong-admin-password>
   SEED_STUDENT_PASSWORD=<strong-student-password>
   EOF
   chmod 600 .env

   docker compose up -d --build
   docker compose exec backend npm run seed
   docker compose ps
   ```
   - `docker-compose.yml` requires `JWT_SECRET` (no hardcoded fallback), enables MongoDB root authentication (`MONGO_URI` uses `authSource=admin`), and **does not publish port `27017`** to the host — MongoDB is reachable only inside `synapse-network`. Docker Compose fails fast if any required variable is missing.
   - `docker-compose.yml` binds `synapse-frontend` (Nginx) to `0.0.0.0:80->80/tcp` and configures `CLIENT_URL=https://maorii.me` / `CORS_ALLOWED_ORIGINS=https://maorii.me` on `synapse-backend` for CORS.

3. **Cloudflare DNS & Free SSL**
   - Point the `A` record for `maorii.me` to the Azure VM public IP with Cloudflare Proxy enabled (**Proxied / Orange Cloud**).
   - Under **SSL/TLS → Overview**, set encryption mode to **Flexible** (Cloudflare terminates HTTPS from browsers and communicates with Nginx over port `80`).
   - Under **SSL/TLS → Edge Certificates**, enable **Always Use HTTPS**.

---

## 📡 API Reference

| Method | Endpoint | Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api` | Public | API overview and endpoint map |
| `GET` | `/api/health` | Public | Service health, uptime, and environment status |
| `POST` | `/api/auth/register` | Public | Register a new student account and return JWT |
| `POST` | `/api/auth/signup` | Public | Alias for student self-registration |
| `POST` | `/api/auth/login` | Public | Authenticate credentials and return JWT |
| `POST` | `/api/auth/forgot-password` | Public | Generate a time-limited SHA-256 hashed reset token |
| `POST` | `/api/auth/reset-password` | Public | Verify reset token and update user password |
| `GET` | `/api/auth/me` | Authenticated | Fetch current authenticated user profile |
| `GET` | `/api/auth/users` | Teacher / Staff / Admin | List all registered users |
| `PATCH` | `/api/auth/users/:id/role` | Admin | Update user role (with self/last-admin guards) |
| `GET` | `/api/audit` | Admin | List recorded security and activity audit logs |
| `GET` | `/api/rooms` | Public | List all labs with live workstation counts |
| `GET` | `/api/rooms/:roomId` | Public | Get room details, workstations, and EC benches |
| `POST` | `/api/rooms/seed` | Public | Seed default department labs, PCs, and inventory |
| `POST` | `/api/seating/claim` | Student / Public | Claim a Working PC with `[Student ID]-[Batch]` tag |
| `POST` | `/api/seating/vacate` | Student / Staff | Vacate a claimed workstation seat |
| `GET` | `/api/seating/unallocated/:roomId` | Public | List vacant workstations in a room |
| `POST` | `/api/seating/exam-reallocate` | Teacher / Staff / Admin | Randomly reassign exam seats to Working PCs only |
| `POST` | `/api/seating/manual-allocate` | Teacher / Staff / Admin | Manually assign a student tag to a PC |
| `POST` | `/api/seating/reset/:roomId` | Teacher / Staff / Admin | Reset all seating allocations in a room |
| `GET` | `/api/tickets` | Public | List all logged workstation maintenance notes |
| `GET` | `/api/tickets/pc/:pcId` | Public | Get ticket/note history for a specific workstation |
| `POST` | `/api/tickets/pc/:pcId/status` | Staff / Teacher / Admin | Update PC status (`Working`, `Needs Repair`, `Fixed`) |
| `POST` | `/api/tickets/pc/:pcId/note` | Authenticated | Submit an issue report or diagnostic note |
| `GET` | `/api/inventory` | Public | List inventory assets (`category` & `search` filters) |
| `GET` | `/api/inventory/ec-lab` | Public | Get Lab 101 benches and electronic gear summary |
| `POST` | `/api/inventory` | Staff / Admin | Register a new hardware inventory item |
| `PUT` | `/api/inventory/ec-lab/table/:tableId` | Staff / Teacher / Admin | Update electronic equipment counts for an EC bench |

---

## 📁 Project Structure

```text
Synapse/
├── .github/
│   └── workflows/
│       └── ci-cd.yml                  # Backend syntax, Vite build & Docker CI
├── client/                            # React + Vite + Tailwind + Three.js Frontend
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf                     # SPA fallback + /api proxy to backend:5000
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       │   ├── auth/
│       │   │   ├── BotanicalAuthLayout.jsx
│       │   │   ├── Login.jsx
│       │   │   └── Register.jsx
│       │   ├── common/
│       │   │   ├── AppLayout.jsx
│       │   │   ├── ErrorBoundary.jsx
│       │   │   ├── Modal.jsx
│       │   │   ├── Navbar.jsx
│       │   │   ├── ProtectedRoute.jsx
│       │   │   ├── StatCard.jsx
│       │   │   └── StatusBadge.jsx
│       │   ├── dashboard/
│       │   │   ├── AdminDashboard.jsx
│       │   │   ├── AnalyticsBarChart.jsx
│       │   │   ├── DashboardRouter.jsx
│       │   │   ├── InventoryPage.jsx
│       │   │   ├── ProgressGaugeCard.jsx
│       │   │   ├── StaffDashboard.jsx
│       │   │   ├── StudentDashboard.jsx
│       │   │   ├── TicketsPage.jsx
│       │   │   └── UsersPage.jsx
│       │   └── lab3d/
│       │       ├── ComputerLabGrid.jsx
│       │       ├── DepartmentRoomMesh.jsx
│       │       ├── EcBenchMesh.jsx
│       │       ├── EcLabView.jsx
│       │       ├── LabCanvas.jsx
│       │       ├── LabControls.jsx
│       │       ├── RoomSelector.jsx
│       │       ├── SeatingModals.jsx
│       │       ├── ServerRackMesh.jsx
│       │       ├── TacticalFloorPlan.jsx
│       │       ├── WorkstationMesh.jsx
│       │       └── WorkstationModal.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   ├── LabDataContext.jsx
│       │   └── ToastContext.jsx
│       └── services/
│           └── api.js
├── server/                            # Express.js + Mongoose REST API
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js
│       ├── config/
│       │   └── db.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── inventoryController.js
│       │   ├── roomController.js
│       │   ├── seatingController.js
│       │   └── ticketController.js
│       ├── middleware/
│       │   └── authMiddleware.js
│       ├── models/
│       │   ├── Inventory.js
│       │   ├── Room.js
│       │   ├── User.js
│       │   └── Workstation.js
│       └── routes/
│           ├── authRoutes.js
│           ├── inventoryRoutes.js
│           ├── roomRoutes.js
│           ├── seatingRoutes.js
│           └── ticketRoutes.js
├── docker-compose.yml
└── README.md
```

---

## 🔒 Security

### 1. HTTPS / SSL & HTTP → HTTPS Redirect
TLS is terminated at the **Cloudflare edge** using a free Cloudflare Edge Certificate (`README.md` deployment steps 3, lines 157–160), with **Always Use HTTPS** enabled so all `http://maorii.me` requests receive a `301` redirect to `https://maorii.me`. `client/nginx.conf` serves plain HTTP on port `80` inside the Docker network and proxies `/api/` to `backend:5000`; `X-Forwarded-For` / `X-Forwarded-Proto` headers are forwarded so the backend sees the real visitor IP. `helmet()` also emits `Strict-Transport-Security: max-age=15552000; includeSubDomains` on API responses.
> Note: Cloudflare SSL mode is **Flexible** (Cloudflare ↔ Azure VM traffic is HTTP on port 80). For end-to-end encryption, switch to **Full (Strict)** and install an origin certificate on the VM/Nginx.

### 2. Rate Limiting
- **Global:** `server/src/server.js` — `express-rate-limit` caps every `/api` route at **100 requests / 15 min / IP** with `RateLimit-*` standard headers.
- **Authentication-specific:** `server/src/middleware/rateLimiters.js` + `server/src/routes/authRoutes.js` — `POST /api/auth/login`, `/api/auth/register`, and `/api/auth/signup` are limited to **10 failed attempts / 15 min / IP** (`authLimiter`), and `POST /api/auth/forgot-password` / `/api/auth/reset-password` are capped at **10 requests / 15 min / IP** (`passwordResetLimiter`).
- `app.set('trust proxy', 2)` trusts the Cloudflare + Nginx proxy hops only; `client/nginx.conf` appends the real client IP to `X-Forwarded-For`.

### 3. Security Headers (Helmet)
`server/src/server.js` calls `app.use(helmet())`, setting `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `X-DNS-Prefetch-Control`, and more. `express.json({ limit: '10kb' })` caps request body size.

### 4. Input Sanitization (Injection Prevention)
`server/src/middleware/sanitizeInput.js` (mounted in `server/src/server.js` after body parsers) runs `mongo-sanitize` on `req.body`, `req.params`, and `req.query`, and additionally strips dotted keys (`a.b`) recursively. This blocks MongoDB operator injection (`$ne`, `$gt`, `$where`, …). `server/src/controllers/authController.js` type-checks `name`/`email`/`password`, and `server/src/models/User.js` validates email format.

### 5. CORS Origin Whitelist
`server/src/server.js` builds an explicit allow-list from `CORS_ALLOWED_ORIGINS` (comma-separated, fallback `CLIENT_URL`, set to `https://maorii.me` in `docker-compose.yml`). Localhost dev origins are added only when `NODE_ENV !== 'production'`. Requests from unlisted origins receive **no** `Access-Control-Allow-Origin` header; `credentials: true` is enabled for the allowed origins.

### 6. Automated Security Tests & Baseline Measures
Run the DB-free security test suite from `server/`:
```bash
npm test
```
`server/test/security.test.js` verifies Helmet + rate-limit headers, allowed vs. blocked CORS origins, the 10-attempt auth limiter (`400` × 10 → `429` on the 11th), and operator/dotted-key stripping by `sanitizeInput`. `server/test/rbac.test.js` covers RBAC and role-assignment protections: `authorize`, `protect` (missing/invalid/production demo tokens), forced `student` role on registration, admin-only role PATCH (with self-change and last-admin guards), and `protect`/`authorize` presence on all privileged mutating routes. `server/test/audit.test.js` covers the admin-only audit API and the fail-open audit writer.

Other baseline controls:
- **JWT Authentication & RBAC:** `server/src/middleware/authMiddleware.js` verifies Bearer JWT signatures and enforces `authorize(...)` roles; synthetic `synapse_jwt_` dev tokens are rejected when `NODE_ENV=production`.
- **Password Hashing:** `bcrypt` (`genSalt(12)`) via the pre-save hook in `server/src/models/User.js`, plus SHA-256 hashed password-reset tokens (`resetPasswordToken`, `resetPasswordExpires`).
- **Database Isolation & Secrets:** Containers communicate over the isolated `synapse-network` bridge, MongoDB port `27017` is **not published** to the host, root credentials are required via `MONGO_ROOT_USERNAME` / `MONGO_ROOT_PASSWORD` (`authSource=admin`), and `JWT_SECRET` / `CORS_ALLOWED_ORIGINS` / `CLIENT_URL` are supplied via environment variables.

### 7. Activity Audit Log
`server/src/models/AuditLog.js` + `server/src/middleware/auditLog.js` record who did what and when — role changes (`role.changed`), self-registrations, seat claims/vacates, exam allocations/resets, ticket status/note updates, and inventory changes. Writes are **fail-open** so a logging failure never breaks the primary operation. `GET /api/audit` (`server/src/routes/auditRoutes.js`) is **admin-only** and capped at 200 entries; the Admin Dashboard displays the latest 100 entries in its **Audit Log** tab.

---

## 🌍 Live Application

Visit the live production deployment at **[https://maorii.me](https://maorii.me)**.

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 👨‍💻 Author

**Marufa**  
Department of Computer Science & Engineering, Jahangirnagar University  
GitHub: [https://github.com/ManamiMayoki](https://github.com/ManamiMayoki)
