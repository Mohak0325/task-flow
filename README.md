# TaskFlow

A full-stack Task Management Web Application built using the MERN Stack (MongoDB, Express.js, React.js, Node.js). The application allows users to securely register, log in, and manage their tasks with complete CRUD functionality.


## Features

- **Authentication** — Register & login with JWT (7-day tokens)
- **Task CRUD** — Create, read, update, delete tasks
- **Status Toggle** — Mark tasks pending ↔ completed
- **Priority Levels** — Low, Medium, High per task
- **Due Dates** — Optional due date per task
- **Search** — Full-text search across title and description
- **Filters** — Filter by status and priority
- **Pagination** — 8 tasks per page
- **Stats Dashboard** — Total / pending / completed counts
- **Responsive UI** — Mobile-friendly sidebar layout
- **Protected Routes** — All task routes require valid JWT

---

## Prerequisites

- Node.js v18+
- MongoDB Atlas URI

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Mohak0325/task-flow.git
cd task-flow
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## Tech Stack

React 18 + Vite, React Router v6, Axios 
Pure CSS with CSS variables 
Lucide React 
React Hot Toast
Node.js + Express.js
JWT (jsonwebtoken) + bcryptjs 
express-validator
MongoDB + Mongoose

---

### Screenshots
![Login](./assets/screenshot/Login.png)
![Dashboard](./assets/screenshot/Dashboard.png)

