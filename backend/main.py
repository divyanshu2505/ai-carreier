from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import connect_db, close_db
from routes import auth, resume, jobs, crop, irrigation, learning, chatbot
import os

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()

app = FastAPI(
    title="AI Career & Agriculture Platform API",
    description="Full-stack AI platform for career automation and agriculture intelligence",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(resume.router)
app.include_router(jobs.router)
app.include_router(crop.router)
app.include_router(irrigation.router)
app.include_router(learning.router)
app.include_router(chatbot.router)

@app.get("/")
async def root():
    return {
        "message": "AI Career & Agriculture Platform API",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "running",
    }

@app.get("/health")
async def health():
    return {"status": "healthy"}
