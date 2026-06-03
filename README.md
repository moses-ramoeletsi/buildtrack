# 🏗️ BuildTrack — Construction Document & Records Management System

A full-stack, **fully self-hosted** web application for construction companies.  
All uploaded files are stored locally on the server — no cloud accounts required.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS, Recharts |
| Backend | Node.js + Express.js (ES Modules) |
| Database | MongoDB + Mongoose |
| File Storage | **Local disk** (`server/uploads/`) |
| HTTP Client | Axios |
| Routing | React Router v6 |
| Notifications | React Hot Toast |

---

## 📁 Project Structure

```
buildtrack/
├── client/                        # React frontend (Vite)
│   └── src/
│       ├── pages/                 # Dashboard, Projects, Employees …
│       ├── components/ui.jsx      # Shared UI components
│       ├── layouts/MainLayout.jsx # Sidebar + topbar shell
│       ├── services/api.js        # Axios API client + fileUrl helper
│       └── utils/helpers.js       # Formatters, CSV export
│
└── server/                        # Express backend
    ├── config/
    │   ├── db.js                  # MongoDB connection
    │   ├── storage.js             # Multer local-disk storage config
    │   └── seed.js                # Sample data loader
    ├── controllers/               # Route handler logic
    ├── models/                    # Mongoose schemas (7 collections)
    ├── routes/                    # Express routers
    └── uploads/                   # ← Uploaded files live here
        ├── documents/             #   PDFs, Word, Excel, images
        ├── profiles/              #   Employee profile pictures
        └── site-photos/           #   Site progress photos
```

---

## ⚙️ Prerequisites

- **Node.js v18+**
- **MongoDB** — local install or [MongoDB Atlas](https://www.mongodb.com/atlas) (free)
- No other external services needed

---

## 🛠️ Setup & Installation

### 1. Clone / unzip the project
```bash
cd buildtrack
```

### 2. Configure environment
```bash
cp server/.env.example server/.env
```
Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/buildtrack
```
That's it — no cloud credentials needed.

### 3. Install dependencies
```bash
# Backend
cd server && npm install && cd ..

# Frontend
cd client && npm install && cd ..
```

### 4. Seed sample data (optional but recommended)
```bash
cd server && npm run seed
```
Loads 5 projects, 5 employees, 3 contractors, 5 equipment items, and 3 incidents.

### 5. Run development servers

**Terminal 1 — Backend (port 5000):**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend (port 3000):**
```bash
cd client
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## 📂 How File Storage Works

| What | Upload path | Served at |
|------|-------------|-----------|
| Documents | `server/uploads/documents/` | `GET /uploads/documents/<file>` |
| Profile pictures | `server/uploads/profiles/` | `GET /uploads/profiles/<file>` |
| Site photos | `server/uploads/site-photos/` | `GET /uploads/site-photos/<file>` |

- Files are named with a timestamp + random number to avoid collisions.
- Deleting a record via the API **also deletes the file from disk**.
- The Vite dev server proxies `/uploads` → `http://localhost:5000/uploads` automatically.
- In production, point your reverse proxy (Nginx / Caddy) to serve `/uploads` from the same server, or configure `VITE_API_URL` in the client.

---

## 📋 Features

| Module | Highlights |
|--------|-----------|
| **Dashboard** | Live stats, pie + bar charts, recent tables |
| **Projects** | CRUD, status filter, budget tracking |
| **Employees** | Profile picture upload, department & contract tracking |
| **Contractors** | Company registry, specialization tagging |
| **Equipment** | QR code generation, maintenance date alerts |
| **Documents** | Drag-and-drop upload, view/download, 7 categories |
| **Site Progress** | Daily reports with photo galleries, expandable cards |
| **Incidents** | Severity levels (Low→Critical), color-coded table rows |
| **Reports** | Charts, date-range filter, CSV export, print |

---

## 🌐 API Reference

| Resource | Endpoints |
|----------|-----------|
| Dashboard | `GET /api/dashboard` |
| Projects | `GET/POST /api/projects` · `GET/PUT/DELETE /api/projects/:id` |
| Employees | `GET/POST /api/employees` · `GET/PUT/DELETE /api/employees/:id` |
| Contractors | `GET/POST /api/contractors` · `PUT/DELETE /api/contractors/:id` |
| Equipment | `GET/POST /api/equipment` · `PUT/DELETE /api/equipment/:id` |
| Documents | `GET/POST /api/documents` · `DELETE /api/documents/:id` |
| Site Reports | `GET/POST /api/site-reports` · `PUT/DELETE /api/site-reports/:id` |
| Incidents | `GET/POST /api/incidents` · `PUT/DELETE /api/incidents/:id` |
| Static files | `GET /uploads/<subfolder>/<filename>` |

---

## 🏗️ Production Deployment

**Build the frontend:**
```bash
cd client && npm run build
# Output → client/dist/
```

**Serve with Nginx example:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # React SPA
    root /var/www/buildtrack/client/dist;
    index index.html;
    location / { try_files $uri $uri/ /index.html; }

    # API + uploaded files
    location /api       { proxy_pass http://localhost:5000; }
    location /uploads   { proxy_pass http://localhost:5000; }
}
```

**Run the backend with PM2:**
```bash
cd server
npm install -g pm2
pm2 start server.js --name buildtrack
pm2 save
```

---

## 📄 License
MIT — free to use and modify.
