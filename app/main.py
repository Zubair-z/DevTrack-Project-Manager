import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os
from app.database import init_db
from app.routers import auth, projects, tasks, comments

# Configure production logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="DevTrack API", 
    version="1.0.0",
    description="A professional Project Management API for SMIT Capstone"
)

# CORS configuration
origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()

# Register routers via app.include_router
app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(tasks.router)
app.include_router(comments.router)

# Serve built frontend from static directory
# When deploying to Railway, frontend/dist contains the built React app
frontend_dist_path = os.path.join(os.getcwd(), "frontend", "dist")

if os.path.exists(frontend_dist_path):
    app.mount("/", StaticFiles(directory=frontend_dist_path, html=True), name="frontend")
else:
    # Fallback if dist doesn't exist yet (useful for local dev)
    @app.get("/")
    def read_root():
        return {
            "message": "Welcome to DevTrack API",
            "docs": "/docs",
            "dashboard": "Frontend build (dist) not found. Run 'npm run build' in the frontend folder."
        }

# Catch-all for React routing (SPA)
@app.exception_handler(404)
async def spa_handler(request: Request, exc):
    if os.path.exists(os.path.join(frontend_dist_path, "index.html")):
        return FileResponse(os.path.join(frontend_dist_path, "index.html"))
    return {"detail": "Not Found"}
