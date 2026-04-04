import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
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

# Accurate Production Pathing
_root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
frontend_dist_path = os.path.join(_root_dir, "frontend", "dist")

logger.info(f"Looking for frontend at: {frontend_dist_path}")

# Root route logic
@app.get("/")
def read_root():
    index_file = os.path.join(frontend_dist_path, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return JSONResponse(status_code=404, content={
        "message": "Welcome to DevTrack API",
        "docs": "/docs",
        "detail": f"Frontend build (dist) not found at {frontend_dist_path}. Ensure 'npm run build' ran successfully."
    })

# Serve other static assets from /assets etc
if os.path.exists(frontend_dist_path):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist_path, "assets")), name="assets")

# SPA Catch-all handling
@app.exception_handler(404)
async def spa_handler(request: Request, exc):
    index_file = os.path.join(frontend_dist_path, "index.html")
    # Don't intercept API routes
    if request.url.path.startswith("/auth") or request.url.path.startswith("/projects") or request.url.path.startswith("/tasks") or request.url.path.startswith("/comments"):
        return JSONResponse(status_code=404, content={"detail": "API Route Not Found"})
        
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return JSONResponse(status_code=404, content={"detail": "Not Found"})
