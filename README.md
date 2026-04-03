# DevTrack API

A professional Project Management API built with FastAPI, SQLModel, and PostgreSQL for the SMIT Python FastAPI Capstone project.

## Features

- **Authentication**: JWT-based secure registration and login with role management.
- **Projects**: Create and manage multiple projects with status tracking.
- **Tasks**: Nested task management within projects, featuring assignment, priority, and status.
- **Comments**: Threaded discussions on tasks for team collaboration.
- **Security**: Ownership-based access control for projects and roles.

## Tech Stack

- **FastAPI**: Modern, high-performance web framework.
- **SQLModel**: Pydantic-powered SQL database modeling.
- **PostgreSQL**: Production-grade relational database (Railway compatible).
- **`uv`**: Fast Python package manager.

## Project Structure

```text
devtrack/
├── pyproject.toml          # UV project config
├── .env.example            # Environment variables template
├── README.md               # Setup + API docs
└── app/
    ├── main.py             # FastAPI entry point
    ├── config.py           # Settings (Pydantic BaseSettings)
    ├── database.py         # Engine + session dependency
    ├── models/             # SQLModel table models
    ├── routers/            # FastAPI routers
    ├── core/               # Security & Dependencies
    └── schemas/            # (Internal schemas)
```

## Setup Instructions

1. **Prerequisites**: Ensure you have `uv` installed.
2. **Installation**:
   ```bash
   uv sync
   ```
3. **Environment Variables**: 
   Copy `.env.example` to `.env` and update the values.
   ```bash
   cp .env.example .env
   ```
4. **Running Locally**:
   ```bash
   uv run fastapi dev app/main.py
   ```
5. **Testing**:
   ```bash
   uv run pytest tests/test_main.py
   ```

## API Endpoint Usage Examples

### 1. Register User
```bash
POST /auth/register
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "secretpassword",
  "full_name": "John Doe",
  "role": "developer"
}
```

### 2. Login
```bash
POST /auth/login
{
  "username": "johndoe",
  "password": "secretpassword"
}
```

### 3. Create Project
```bash
POST /projects/
Authorization: Bearer <TOKEN>
{
  "name": "DevTrack Refactor",
  "description": "Redesign the core API structure",
  "status": "active"
}
```

### 4. Create Task in Project
```bash
POST /projects/{project_id}/tasks/
Authorization: Bearer <TOKEN>
{
  "title": "Setup PostgreSQL",
  "status": "in_progress",
  "priority": "high"
}
```

## API Documentation

Once the server is running, access the interactive docs at:
- Swagger UI: `http://localhost:8000/docs`

## License
MIT
