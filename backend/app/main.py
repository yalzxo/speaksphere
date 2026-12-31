"""
SpeakSphere FastAPI Backend Server
"""

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import json
from app.services.speech_analyzer import generate_ai_report, analyze_transcript

app = FastAPI(
    title="SpeakSphere AI Backend API",
    description="AI Public Speaking Simulator backend providing speech analysis, vision metrics, and report generation.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    mode: str
    environment: str
    audienceType: str
    audienceSize: int
    durationSeconds: float
    transcript: str
    speechTitle: Optional[str] = "Untitled Speech"
    rawMetrics: Optional[Dict[str, Any]] = None

class QARequest(BaseModel):
    questionId: str
    question: str
    userAnswerText: str
    mode: str

@app.get("/")
def read_root():
    return {
        "status": "online",
        "app": "SpeakSphere AI Simulator Backend",
        "version": "1.0.0"
    }

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "speaksphere-backend"}

@app.post("/api/analyze-speech")
def analyze_speech(req: AnalyzeRequest):
    try:
        report = generate_ai_report(
            mode=req.mode,
            environment=req.environment,
            audience_type=req.audienceType,
            duration_seconds=req.durationSeconds,
            transcript=req.transcript,
            raw_metrics=req.rawMetrics or {}
        )
        return {
            "success": True,
            "report": report
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/evaluate-answer")
def evaluate_qa_answer(req: QARequest):
    transcript_info = analyze_transcript(req.userAnswerText, 30.0)
    word_count = transcript_info["word_count"]
    
    score = min(95, max(60, 70 + (word_count // 3)))
    feedback = "Good point! You addressed the core concept directly with logical clarity."
    if word_count < 10:
        feedback = "Consider expanding your answer with specific examples and measurable impact."
        score = 65
    
    return {
        "success": True,
        "score": score,
        "feedback": feedback
    }

@app.post("/api/upload-presentation")
async def upload_presentation(file: UploadFile = File(...)):
    filename = file.filename or "presentation.pdf"
    content_type = file.content_type
    
    # Generate mock extracted slides for demo PDF/PPTX upload
    slides = [
        {"id": "s1", "title": "Title & Executive Summary", "contentSnippet": "Introducing SpeakSphere AI Flight Simulator", "pageIndex": 1},
        {"id": "s2", "title": "Market Opportunity & Pain Points", "contentSnippet": "70% of professionals report public speaking anxiety", "pageIndex": 2},
        {"id": "s3", "title": "Product Demo & Vision", "contentSnippet": "Real-time 3D dynamic audience reaction simulation", "pageIndex": 3},
        {"id": "s4", "title": "Financial Projections & Roadmap", "contentSnippet": "Targeting $5M ARR with high B2B enterprise retention", "pageIndex": 4},
    ]
    
    return {
        "success": True,
        "filename": filename,
        "contentType": content_type,
        "slideCount": len(slides),
        "slides": slides
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
