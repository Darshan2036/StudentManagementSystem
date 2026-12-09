# Student Registration & Management System (REST API + MongoDB)

A full-stack RESTful Web Service and responsive frontend built with **Node.js**, **Express.js**, **MongoDB**, **Mongoose**, and **Bootstrap 5**.

## Features

- **RESTful API Design**: Clean separation into `models/`, `controllers/`, `routes/`, `middleware/`, and `config/`.
- **MongoDB & Mongoose**: Schema validation, unique email index, automatic `createdAt`/`updatedAt` timestamps, and `ObjectId` error handling.
- **Full CRUD Operations**: `POST`, `GET` (all + single + query filters), `PUT`, `PATCH`, and `DELETE`.
- **Middleware & Security**: `cors()`, `express.json()`, `express.urlencoded()`, custom request logger, input validation, 404 handler, and centralized Mongoose/MongoDB error handler.
- **Responsive Frontend**: Home dashboard with API summary, Student Registration form, and Student List with search, year filter, Edit modal, and Delete confirmation modal.
- **Postman Ready**: Includes an importable Postman v2.1 collection in `postman/Student_Management_API.postman_collection.json`.

## Project Structure

```
StudentManagementSystem/
├── config/
│   └── db.js
├── controllers/
│   └── studentController.js
├── middleware/
│   ├── errorHandler.js
│   ├── logger.js
│   └── validateStudent.js
├── models/
│   └── Student.js
├── postman/
│   └── Student_Management_API.postman_collection.json
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── home.js
│   │   ├── main.js
│   │   ├── register.js
│   │   └── students.js
│   ├── 404.html
│   ├── index.html
│   ├── register.html
│   └── students.html
├── routes/
│   └── studentRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Setup & Run Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables (`.env`)**:
   - Copy `.env.example` to `.env` and choose your database mode (`local` or `atlas`) as handled in `config/db.js`:
   - **Option A — Local MongoDB** (`DB_MODE=local` + `MONGODB_URI`):
     ```env
     PORT=3000
     DB_MODE=local
     MONGODB_URI=mongodb://127.0.0.1:27017/student_management_db
     ```
   - **Option B — MongoDB Atlas** (`DB_MODE=atlas` + `MONGODB_ATLAS_URI`):
     ```env
     PORT=3000
     DB_MODE=atlas
     MONGODB_ATLAS_URI=mongodb+srv://<username>:<password>@<cluster-url>/student_management_db?retryWrites=true&w=majority
     ```
   - Reference template in `.env.example`:
     ```env
     PORT=3000

     # Database Mode: local or atlas
     DB_MODE=atlas

     # Local MongoDB
     MONGODB_URI=mongodb://127.0.0.1:27017/student_management_db

     # MongoDB Atlas
     MONGODB_ATLAS_URI=mongodb+srv://<username>:<password>@<cluster-url>/student_management_db?retryWrites=true&w=majority
     ```

3. **Start the server**:
   ```bash
   npm start
   ```
   *(For development auto-reload on Node 18+, you can also run `npm run dev`.)*
   Open **http://localhost:3000** in your browser.

## API Endpoints

| Method | Endpoint | Description | Status Codes |
| ------ | -------- | ----------- | ------------ |
| `GET` | `/api/health` | Server & MongoDB connection check | `200`, `503` |
| `GET` | `/api/students` | List students (`?year=`, `?department=`, `?search=`) | `200` |
| `GET` | `/api/students/:id` | Get student by MongoDB `_id` | `200`, `400`, `404` |
| `POST` | `/api/students` | Create a new student | `201`, `400`, `409` |
| `PUT` | `/api/students/:id` | Full update of a student | `200`, `400`, `404`, `409` |
| `PATCH` | `/api/students/:id` | Partial update of a student | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/students/:id` | Delete a student | `200`, `400`, `404` |

## Testing with Postman

1. Open **Postman** and click **Import**.
2. Select `postman/Student_Management_API.postman_collection.json`.
3. By default, `{{baseUrl}}` is set to `http://localhost:3000` (change it to your Render URL after deployment).
4. Run **2. Create Student (POST)** first—its test script automatically saves the created `_id` into `{{studentId}}` for `GET /:id`, `PUT`, `PATCH`, and `DELETE`.

## Cloud Deployment (MongoDB Atlas + Render)

1. **Set up MongoDB Atlas**:
   - Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com).
   - Create a database user (username & password).
   - Under **Network Access**, allow access from anywhere (`0.0.0.0/0`) so Render servers can connect.
   - Copy the **Connection String** (Drivers -> Node.js) and replace `<username>` and `<password>`.

2. **Push code to GitHub (Security Best Practices)**:
   - **Never commit or upload `.env` or MongoDB credentials/connection strings to GitHub.**
   - Verify `.gitignore` includes `.env` and `node_modules/` before pushing.
   - Only commit `.env.example` with placeholder values (`<username>`, `<password>`, `<cluster-url>`).
   - If credentials are ever exposed in a commit, rotate/change your MongoDB Atlas database user password immediately.

3. **Deploy on Render**:
   - Go to [render.com](https://render.com) -> **New +** -> **Web Service**.
   - Connect your GitHub repository (requires Node `>=18.0.0` as defined in `package.json`).
   - Configure the service settings:
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
     - **Health Check Path**: `/api/health`
   - Under **Environment Variables**, add:
     - `DB_MODE=atlas`
     - `MONGODB_ATLAS_URI=your_atlas_connection_string`
     - `NODE_ENV=production`
   - **Port Configuration**: Render automatically provides the `PORT` environment variable, and `server.js` binds to `process.env.PORT || 3000`, so you do not need to set `PORT` manually on Render.
   - Click **Create Web Service** and wait for `/api/health` to report `status: "OK"` and `database: "connected"`.
