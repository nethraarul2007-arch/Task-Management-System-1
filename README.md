# Task Management System (REST API)

A REST API to create, view, update, delete, search, filter and sort tasks, built with Node.js, Express.js and MongoDB (Mongoose).

**Live API:** <add your Render / Railway link here>

## Features
- CRUD for tasks stored in MongoDB (data survives a server restart)
- Input validation and clear error messages with correct HTTP status codes
- Filter by status, priority or category; search by title; sort by creation or due date
- Task summary (total, pending, in progress, completed, overdue)
- Bonus: pagination, task categories, overdue tasks

## Tech stack
Node.js, Express.js, MongoDB, Mongoose, dotenv, Nodemon, Postman

## Setup
```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
# edit .env and set MONGO_URI
npm run dev
```
The API runs at http://localhost:5000.

## Environment variables
| Name | Description |
|---|---|
| `PORT` | Port the server listens on (default 5000) |
| `MONGO_URI` | MongoDB connection string (local or Atlas) |
| `NODE_ENV` | `development` or `production` |

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Check server status |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/tasks/stats` | Task summary |

**Query parameters for `GET /api/tasks`:** `status`, `priority`, `category`, `search`, `sort` (`latest`, `oldest`, `dueDate`), `overdue=true`, `page`, `limit`

**Sample request body**
```json
{
  "title": "Complete Node.js Assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-10"
}
```

**Status codes:** 200 success, 201 created, 400 invalid request or input, 404 not found, 500 server error

## Testing with Postman
Import `postman/task-management-api.postman_collection.json`. Run **Create task** first, because it saves the new task's id for the other requests.

## Screenshots
Add Postman screenshots of successful CRUD operations and error responses in a `screenshots` folder.

## AI usage note
AI was used for <describe: e.g. planning, debugging, explanations>. I reviewed and understand all of the code in this project.
