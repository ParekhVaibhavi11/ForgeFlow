# ForgeFlow MES — Production Deployment Guide

This guide provides step-by-step deployment instructions for deploying **ForgeFlow** with the recommended infrastructure stack:
- **Frontend**: Vercel or Netlify (React SPA)
- **Backend API**: Render, Railway, or Fly.io (Node.js/Express)
- **Database**: Managed PostgreSQL (Supabase, Neon, Railway Postgres, or Render Postgres)

---

## 🛠 Step 1: Provision Managed PostgreSQL Database

1. Create a PostgreSQL database instance on **Supabase**, **Neon**, **Railway**, or **Render**.
2. Copy the database connection URI string.
3. Example format:
   ```env
   DATABASE_URL="postgresql://postgres:securepassword@db.supabase.co:5432/postgres?schema=public"
   ```

---

## ⚙️ Step 2: Deploy Backend Node API (Render / Railway)

### 1. Connect Repository
In your Render/Railway dashboard, create a new **Web Service** pointing to the repository's `server/` directory.

### 2. Set Environment Variables
Configure the following environment variables in your hosting provider's dashboard:

| Variable | Recommended Value / Description |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | `5000` (or provider's default `$PORT`) |
| `DATABASE_URL` | Your managed PostgreSQL connection URI |
| `JWT_SECRET` | A random 32-character secret key |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | Deployed frontend URL (e.g. `https://forgeflow.vercel.app`) |

### 3. Build & Start Commands
- **Build Command**: `npm install && npx prisma generate`
- **Start Command**: `npm start` (Runs `node src/server.js` — no dev tools)

### 4. Database Migrations
Execute the production migration command against your live database:
```bash
npx prisma migrate deploy
```

> [!NOTE]
> To seed the 4 verified demo accounts (`admin@flowmanufact.com`, etc.) on a staging deployment, run:
> ```bash
> npm run db:seed
> ```

---

## 🌐 Step 3: Deploy Frontend (Vercel / Netlify)

### 1. Connect Repository
In Vercel or Netlify, select the `client/` workspace root directory.

### 2. Configure Environment Variable
Add the backend API endpoint URL:
```env
VITE_API_URL="https://your-backend-api.onrender.com/api"
```

### 3. Build & Output Settings
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

SPA rewrites are automatically handled via `vercel.json` (Vercel) or `_redirects` (Netlify).

---

## 🧪 Step 4: Verification Checklist

Once both services are deployed:
1. **Health Check**: Open `https://your-backend-api.onrender.com/api/health` and verify HTTP 200 `{ status: "OK", app: "ForgeFlow MES Platform" }`.
2. **Authentication**: Open the deployed frontend, navigate to `/login`, and test logging in with demo credentials.
3. **Core End-to-End Flow**:
   - Check Dashboard KPI tiles & Manufacturing Orders.
   - Inspect Work Centers utilization chart.
   - Create a Manufacturing Order → Check auto-generated Work Orders on Kanban board.
   - Complete a Work Order → Verify stock ledger balance auto-updates.
   - Download an Excel or PDF report.
