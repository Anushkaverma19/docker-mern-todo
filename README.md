# TodoFlow — Simple Frontend + Backend

A clean todo app with a **static HTML/CSS/JS frontend** and a **Node.js + Express REST API** backend.  
The folder structure is intentionally Docker-ready — you can add your own `Dockerfile` and `docker-compose.yml` to the `docker/` root.

---

## 📁 Project Structure

```
docker/
├── frontend/          ← Static HTML/CSS/JS
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── backend/           ← Node.js + Express REST API
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

## 🚀 Running Locally

### 1. Start the Backend

```bash
cd backend
npm install
npm start          # or: node server.js
```

API runs at → **http://localhost:5000**

### 2. Open the Frontend

Simply open `frontend/index.html` in your browser.  
*(No build step needed — it's plain HTML/JS)*

Or serve it with any static server:
```bash
npx -y serve frontend
```

---

## 🔌 REST API Endpoints

| Method | Route                        | Description              |
|--------|------------------------------|--------------------------|
| GET    | `/api/health`                | Health check             |
| GET    | `/api/todos`                 | Get all todos            |
| GET    | `/api/todos/:id`             | Get single todo          |
| POST   | `/api/todos`                 | Create a todo            |
| PUT    | `/api/todos/:id`             | Update todo (text/done)  |
| DELETE | `/api/todos/:id`             | Delete a todo            |
| DELETE | `/api/todos/clear/completed` | Delete all completed     |

### Example cURL

```bash
# Create a todo
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"text": "Learn Docker"}'

# Toggle completed
curl -X PUT http://localhost:5000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

---

## 🐳 Docker (Add Yourself)

This repo is Docker-ready. You can add:
- `backend/Dockerfile`
- `frontend/Dockerfile`  
- `docker-compose.yml` at root

The backend uses `process.env.PORT` (default `5000`) for easy container config.
