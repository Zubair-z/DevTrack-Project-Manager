from fastapi import FastAPI
from app.database import init_db
from app.routers import auth, projects, tasks, comments

app = FastAPI(
    title="DevTrack API", 
    version="1.0.0",
    description="A professional Project Management API for SMIT Capstone"
)

@app.on_event("startup")
def on_startup():
    init_db()

# Register routers via app.include_router
app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(tasks.router)
app.include_router(comments.router)

@app.get("/")
def read_root():
    return {
        "message": "Welcome to DevTrack API",
        "docs": "/docs",
        "version": "1.0.0"
    }
