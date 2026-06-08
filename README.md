# PDF QR Management System

Admin-only dashboard for uploading PDFs, auto-generating QR codes, embedding them into the PDFs, and sharing unique URLs that open the PDF directly in the browser.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT + bcrypt |
| PDF Processing | pdf-lib |
| QR Generation | qrcode |
| File Upload | Multer |

---

## Project Structure

```
pdf-qr-system/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # DB schema
│   │   └── seed.js             # Admin seed
│   ├── src/
│   │   ├── controllers/        # Business logic
│   │   ├── middleware/         # Auth + upload
│   │   ├── routes/             # API routes
│   │   ├── services/           # PDF + QR service
│   │   └── app.js              # Express entry
│   ├── uploads/                # File storage (auto-created)
│   │   ├── originals/
│   │   ├── processed/
│   │   └── qrcodes/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/              # Login, Dashboard, Upload, Documents, Settings
│   │   ├── components/
│   │   ├── layouts/            # DashboardLayout with sidebar
│   │   ├── services/           # Axios API client
│   │   ├── hooks/              # useAuth context
│   │   └── App.jsx
│   └── package.json
└── docker-compose.yml
```

---

## Quick Start (Docker — Recommended)

### Prerequisites
- Docker + Docker Compose installed

### Steps

```bash
# 1. Clone / copy the project
cd pdf-qr-system

# 2. Start everything
docker compose up --build

# 3. Open the app
# Frontend: http://localhost:5173
# Backend:  http://localhost:5000
```

Default admin credentials:
- Email: `admin@example.com`
- Password: `ChangeMe_12345`

---

## Manual Setup (without Docker)

### Prerequisites
- Node.js 18+
- PostgreSQL running locally

### Backend

```bash
cd backend

# 1. Install dependencies
npm install

# 2. Copy env file and fill in values
cp .env.example .env
# Edit .env — set DATABASE_URL to your PostgreSQL connection string

# 3. Push schema to DB
npx prisma db push

# 4. Generate Prisma client
npx prisma generate

# 5. Seed admin account
node prisma/seed.js

# 6. Start dev server
npm run dev
```

Backend runs on: `http://localhost:5000`

### Frontend

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev
```

Frontend runs on: `http://localhost:5173`

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/pdf_qr_db` |
| `JWT_SECRET` | Long random secret (min 32 chars) | `some_very_long_random_string` |
| `JWT_EXPIRES_IN` | Token expiry | `8h` |
| `ADMIN_EMAIL` | Seed admin email | `admin@example.com` |
| `ADMIN_PASSWORD` | Seed admin password | `ChangeMe_12345` |
| `PUBLIC_APP_URL` | Base URL for QR links | `http://localhost:5000` |
| `MAX_FILE_SIZE_MB` | Max PDF upload size | `20` |
| `CORS_ORIGIN` | Frontend URL | `http://localhost:5173` |

---

## API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login with email/password |
| GET | `/api/auth/me` | Get current admin (protected) |
| POST | `/api/auth/change-password` | Change password (protected) |

### Documents (all protected)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/documents/upload` | Upload 1–2 PDFs |
| GET | `/api/documents` | List all documents |
| GET | `/api/documents/:id` | Get single document |
| DELETE | `/api/documents/:id` | Delete document + files |
| GET | `/api/documents/:id/download` | Download processed PDF |

### Public
| Method | Endpoint | Description |
|---|---|---|
| GET | `/pdf/:token` | Open processed PDF in browser |

---

## Upload Request Format

`POST /api/documents/upload` — multipart/form-data

| Field | Type | Required | Description |
|---|---|---|---|
| `pdf1` | File | At least one | First PDF file |
| `pdf2` | File | Optional | Second PDF file |
| `position` | string | No | `top-right` \| `top-left` \| `bottom-right` \| `bottom-left` \| `custom` |
| `pageSelection` | string | No | `all` \| `first` \| `1,3,5` (comma-separated page numbers) |
| `qrSize` | number | No | QR size in PDF points (default: 100) |
| `customX` | number | If position=custom | X coordinate from left |
| `customY` | number | If position=custom | Y coordinate from bottom |

---

## Database Schema

```sql
-- admins
id          SERIAL PRIMARY KEY
email       TEXT UNIQUE NOT NULL
password    TEXT NOT NULL  -- bcrypt hashed
created_at  TIMESTAMP DEFAULT NOW()

-- documents
id                  TEXT PRIMARY KEY  -- cuid
title               TEXT NOT NULL
original_file_path  TEXT NOT NULL
processed_file_path TEXT
qr_token            TEXT UNIQUE NOT NULL
qr_url              TEXT NOT NULL
qr_image_path       TEXT
upload_date         TIMESTAMP DEFAULT NOW()
created_at          TIMESTAMP DEFAULT NOW()
updated_at          TIMESTAMP
```

---

## Features

- **Admin-only** — no public registration, single seeded admin
- **Dual PDF upload** — upload 2 PDFs in one request
- **Auto QR generation** — unique token + URL per document
- **QR embedding** — configurable position and size inside PDF
- **Page targeting** — first page, all pages, or specific pages
- **Document management** — list, search, view, download, delete
- **Public PDF route** — `/pdf/:token` opens PDF directly in browser
- **JWT auth** — protected dashboard, token stored in localStorage
- **Responsive UI** — dark theme, mobile sidebar
