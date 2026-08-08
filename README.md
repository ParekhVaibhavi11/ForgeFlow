# FlowManufact — Modular Manufacturing Execution System (MES)

FlowManufact is a modular manufacturing management system that digitizes end-to-end shopfloor production (from Manufacturing Order creation to finished stock output), replacing manual tracking and spreadsheets.

---

## 🔑 Demo Login Credentials

> [!IMPORTANT]
> Since public registration of **Admin** accounts is prohibited for security, the seeded Admin account below is the **only way into the system with full administrative privileges**.

| Role | Email Address | Password | Privileges & Primary Views |
|---|---|---|---|
| **Admin** | `admin@flowmanufact.com` | `Admin@123` | Full access, system configuration, all modules |
| **Manufacturing Manager** | `manager@flowmanufact.com` | `Manager@123` | MO creation, Work Center scheduling, Analytics |
| **Shop Operator** | `operator@flowmanufact.com` | `Operator@123` | Work Orders Kanban board, status updates, issue logging |
| **Inventory Lead** | `inventory@flowmanufact.com` | `Inventory@123` | Product catalog, Stock Ledger, manual adjustments |

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+)
- PostgreSQL database

### 1. Installation
```bash
npm run install:all
```

### 2. Environment Configuration
Create a `.env` file in `server/` with:
```env
PORT=5000
DATABASE_URL="postgresql://user:password@localhost:5432/flowmanufact?schema=public"
JWT_SECRET="flowmanufact_jwt_super_secret_key_2026"
JWT_EXPIRES_IN="7d"
```

### 3. Database Migration & Rich Seeding
```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 4. Running Development Servers
```bash
npm run dev
```
- Client App: `http://localhost:5173`
- Express API: `http://localhost:5000`

---

## 🛠 Tech Stack

- **Frontend**: React 18 (Vite), TailwindCSS, React Router v6, TanStack Query, Zustand, react-hook-form + zod, Recharts, Lucide React icons.
- **Backend**: Node.js + Express (REST API), Prisma ORM, PostgreSQL, JWT Auth, bcryptjs, PDFKit, ExcelJS.
