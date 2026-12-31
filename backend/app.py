import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.database.connection import init_db
from backend.routers import auth, speech, sessions, modes

app = FastAPI(
    title="SpeakSphere AI Simulator Backend",
    description="Production-grade AI Public Speaking Coach API",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Database tables
init_db()

# Mount Static Storage for Video & Audio Recordings
STORAGE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "storage")
os.makedirs(os.path.join(STORAGE_DIR, "recordings"), exist_ok=True)
app.mount("/storage", StaticFiles(directory=STORAGE_DIR), name="storage")

# Include Routers
app.include_router(auth.router)
app.include_router(speech.router)
app.include_router(sessions.router)
app.include_router(modes.router)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "app": "SpeakSphere AI Public Speaking Simulator Backend",
        "version": "2.0.0"
    }

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "speaksphere-backend-v2"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app:app", host="0.0.0.0", port=8000, reload=True)
