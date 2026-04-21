# 🎓 Smart Faculty Task & Leave Manager

A full-stack, production-ready web application for faculty members to manage tasks, leaves, and files. Built with React, Express.js, and PostgreSQL — optimized for AWS deployment.

---

## 🛠️ Tech Stack

| Layer     | Technology                              |
|-----------|------------------------------------------|
| Frontend  | React 19, Vite, Tailwind CSS 3, Axios    |
| Backend   | Node.js, Express.js                      |
| Database  | PostgreSQL (Amazon RDS compatible)       |
| Storage   | AWS S3 / Local filesystem fallback       |
| Auth      | JWT + bcrypt                             |

---

## 📁 Project Structure

```
CC project/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # Navbar, Sidebar, Layout, ProtectedRoute
│   │   ├── context/           # AuthContext (JWT state)
│   │   ├── pages/             # Dashboard, Tasks, Leaves, Files, Login, Register
│   │   ├── services/          # Axios API service
│   │   ├── App.jsx            # Root component with routing
│   │   ├── main.jsx           # Entry point
│   │   └── index.css          # Tailwind + custom styles
│   ├── .env                   # VITE_API_URL
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                    # Express backend
│   ├── config/db.js           # PostgreSQL connection pool
│   ├── controllers/           # Auth, Task, Leave, File controllers
│   ├── middlewares/           # JWT auth, error handler
│   ├── models/init.js         # Database schema initialization
│   ├── routes/                # API route definitions
│   ├── uploads/               # Local file storage (dev)
│   ├── server.js              # Express entry point
│   ├── .env                   # Environment variables
│   └── package.json
│
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Clone & Setup Database

```bash
# Create PostgreSQL database
psql -U postgres -c "CREATE DATABASE faculty_manager;"
```

### 2. Configure Backend

```bash
cd server
cp .env.example .env
# Edit .env with your database credentials:
#   DATABASE_URL=postgresql://username:password@localhost:5432/faculty_manager
#   JWT_SECRET=your_secret_key
npm install
npm run dev
```

### 3. Configure Frontend

```bash
cd client
npm install
npm run dev
```

The app will be available at:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000

---

## 📡 API Documentation

### Authentication
| Method | Endpoint            | Body                          | Description    |
|--------|---------------------|-------------------------------|----------------|
| POST   | `/api/auth/register`| `{name, email, password}`     | Register user  |
| POST   | `/api/auth/login`   | `{email, password}`           | Login user     |

### Tasks (🔒 Auth Required)
| Method | Endpoint          | Body/Params                              | Description      |
|--------|-------------------|------------------------------------------|------------------|
| GET    | `/api/tasks`      | `?status=pending&search=...&page=1`      | Get all tasks    |
| POST   | `/api/tasks`      | `{title, description, deadline}`         | Create task      |
| PUT    | `/api/tasks/:id`  | `{title, description, deadline, status}` | Update task      |
| DELETE | `/api/tasks/:id`  | -                                        | Delete task      |

### Leaves (🔒 Auth Required)
| Method | Endpoint       | Body                                | Description    |
|--------|----------------|--------------------------------------|----------------|
| GET    | `/api/leaves`  | `?page=1&limit=10`                  | Get all leaves |
| POST   | `/api/leaves`  | `{start_date, end_date, reason}`    | Apply for leave|

### Files (🔒 Auth Required)
| Method | Endpoint            | Body                  | Description     |
|--------|---------------------|-----------------------|-----------------|
| GET    | `/api/files`        | `?page=1&limit=12`   | Get all files   |
| POST   | `/api/files/upload` | `FormData {file}`     | Upload file     |
| DELETE | `/api/files/:id`    | -                     | Delete file     |

---

## 🗄️ Database Schema

```sql
-- Users
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tasks
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  title VARCHAR(200) NOT NULL,
  description TEXT,
  deadline DATE,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leaves
CREATE TABLE leaves (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Files
CREATE TABLE files (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  file_url TEXT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_type VARCHAR(50),
  file_size INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔐 Environment Variables

### Backend (`server/.env`)
```env
PORT=5000
DATABASE_URL=postgresql://user:pass@host:5432/faculty_manager
JWT_SECRET=your_jwt_secret
AWS_ACCESS_KEY=your_key
AWS_SECRET_KEY=your_secret
AWS_BUCKET_NAME=your_bucket
AWS_REGION=ap-south-1
STORAGE_MODE=local           # 'local' or 's3'
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## ☁️ AWS Deployment

### EC2 (Backend)
```bash
# Install Node.js, clone repo, install deps
npm install -g pm2
cd server && npm install
pm2 start server.js --name faculty-api
pm2 save && pm2 startup
```

### RDS (Database)
- Create PostgreSQL RDS instance
- Update `DATABASE_URL` with RDS endpoint
- Ensure security group allows port 5432 from EC2

### S3 (File Storage)
- Create S3 bucket with appropriate policies
- Set `STORAGE_MODE=s3` and add AWS credentials
- Enable CORS on bucket for frontend access

### Production Frontend
```bash
cd client
npm run build
# Serve dist/ via Nginx or S3 static hosting
```

---

## ✨ Features

- ✅ JWT authentication (login/register)
- ✅ Dashboard with stat cards
- ✅ Task CRUD with search, filter, pagination
- ✅ Leave application with history table
- ✅ File upload (S3/local) with preview
- ✅ Dark mode toggle
- ✅ Responsive design
- ✅ Glassmorphism UI
- ✅ AWS-ready architecture
