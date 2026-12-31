import os
import json
import uuid
import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional

from backend.database.connection import get_db
from backend.database.models import UserModel, SessionModel, ReportModel, TimelineModel
from backend.database.schema import SpeechProcessRequestSchema, AnswerEvaluateRequestSchema
from backend.routers.auth import get_current_user
from backend.services.whisper_service import transcribe_and_analyze_audio_file
from backend.services.mediapipe_service import analyze_video_recording
from backend.services.scoring_service import compute_speech_scores
from backend.services.llm_service import generate_session_coaching_report

STORAGE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "storage", "recordings")
os.makedirs(STORAGE_DIR, exist_ok=True)

router = APIRouter(prefix="/api/speech", tags=["Speech Processing"])

@router.post("/upload-media")
async def upload_media(
    file: UploadFile = File(...),
    session_id: str = Form(...),
    current_user: UserModel = Depends(get_current_user)
):
    filepath = os.path.join(STORAGE_DIR, f"{session_id}.webm")
    contents = await file.read()
    with open(filepath, "wb") as f:
        f.write(contents)
    return {"success": True, "url": f"/storage/recordings/{session_id}.webm"}

@router.post("/process-recording")
async def process_recording(
    req: SpeechProcessRequestSchema,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session_id = req.sessionId if req.sessionId else "sess_" + uuid.uuid4().hex[:12]
    video_disk_path = os.path.join(STORAGE_DIR, f"{session_id}.webm")
    
    has_video_file = os.path.exists(video_disk_path)
    video_url = f"/storage/recordings/{session_id}.webm" if has_video_file else (req.videoUrl or "")

    # 1. Server-Side Audio & Whisper Transcription Analysis
    try:
        audio_analysis = transcribe_and_analyze_audio_file(
            audio_filepath=video_disk_path if has_video_file else "",
            duration_seconds=req.durationSeconds,
            raw_transcript=req.transcript
        )
    except Exception as err:
        raise HTTPException(status_code=500, detail=f"Audio Transcription Stage Failed: {str(err)}")

    speech_detected = audio_analysis.get("speechDetected", False) and audio_analysis.get("totalWordCount", 0) > 0

    # 2. MediaPipe Video Vision Telemetry
    try:
        raw_vision = req.rawVisionMetrics or {}
        body_analysis = analyze_video_recording(
            video_filepath=video_disk_path if has_video_file else "",
            duration_seconds=req.durationSeconds,
            raw_vision=raw_vision
        )
    except Exception as err:
        raise HTTPException(status_code=500, detail=f"Body Language Vision Stage Failed: {str(err)}")

    # 3. Backend Mathematical Scoring Engine (LLM NEVER generates scores; null when speech_detected is False)
    scores = compute_speech_scores(
        audio_analysis=audio_analysis,
        body_analysis=body_analysis,
        word_count=audio_analysis["totalWordCount"],
        duration_seconds=req.durationSeconds
    )

    # 4. LLM Coaching & Question Synthesis Engine (Explains results; empty when speech_detected is False)
    coaching = generate_session_coaching_report(
        mode=req.mode,
        environment=req.environment,
        transcript=audio_analysis["transcript"],
        duration_seconds=req.durationSeconds,
        audio_metrics=audio_analysis,
        body_metrics=body_analysis,
        scores=scores
    )

    # 5. Developer-Only "Analysis Debug" Object
    debug_info = {
        "audioReceived": has_video_file or len(req.transcript or "") > 0,
        "videoReceived": has_video_file,
        "audioDurationSeconds": req.durationSeconds,
        "speechDetected": speech_detected,
        "transcriptWordCount": audio_analysis["totalWordCount"],
        "transcriptPreview": audio_analysis["transcript"][:100] if speech_detected else "",
        "whisperCompleted": True,
        "voiceAnalysisCompleted": True,
        "bodyAnalysisCompleted": True,
        "timelineEventsDetected": len(coaching["timeline"]),
        "llmReceivedTranscript": speech_detected,
        "llmReceivedMetrics": True
    }

    # 6. Database Session & Report Persistence
    report_id = "rep_" + uuid.uuid4().hex[:12]

    existing_session = db.query(SessionModel).filter(SessionModel.id == session_id).first()
    if existing_session:
        session_obj = existing_session
    else:
        session_obj = SessionModel(
            id=session_id,
            user_id=current_user.id,
            title=req.speechTitle or f"{req.mode.replace('_', ' ').title()} Session",
            mode=req.mode,
            environment=req.environment,
            audience_type=req.audienceType,
            audience_size=req.audienceSize,
            duration_seconds=req.durationSeconds,
            video_path=video_url,
            audio_path=video_url,
            created_at=datetime.datetime.utcnow()
        )
        db.add(session_obj)

    report_obj = ReportModel(
        id=report_id,
        session_id=session_id,
        overall_score=scores.get("overall_score"),
        voice_score=scores.get("voice_score"),
        body_language_score=scores.get("body_score"),
        structure_score=scores.get("content_score"),
        engagement_score=scores.get("engagement_score"),
        professionalism_score=scores.get("overall_score"),
        overall_summary=coaching["overallSummary"],
        things_done_well=json.dumps(coaching["thingsDoneWell"]),
        areas_for_improvement=json.dumps(coaching["areasForImprovement"]),
        recommendations=json.dumps(coaching["recommendations"]),
        voice_details_json=json.dumps(audio_analysis),
        body_details_json=json.dumps(body_analysis),
        transcript=audio_analysis["transcript"],
        ai_questions_json=json.dumps(coaching["aiQuestions"])
    )
    db.add(report_obj)

    for event in coaching["timeline"]:
        t_id = "tm_" + uuid.uuid4().hex[:10]
        tm_obj = TimelineModel(
            id=t_id,
            session_id=session_id,
            start_timestamp=event["startTimestamp"],
            end_timestamp=event["endTimestamp"],
            title=event["title"],
            event_description=event["eventDescription"],
            metric_tag=event.get("metricTag", "Voice"),
            event_type=event.get("eventType", "warning")
        )
        db.add(tm_obj)

    db.commit()
    db.refresh(session_obj)

    return {
        "success": True,
        "sessionId": session_id,
        "report": {
            "id": report_id,
            "sessionId": session_id,
            "date": session_obj.created_at.isoformat(),
            "title": session_obj.title,
            "mode": req.mode,
            "environment": req.environment,
            "audienceType": req.audienceType,
            "audienceSize": req.audienceSize,
            "durationSeconds": req.durationSeconds,
            "videoUrl": video_url,
            "audioUrl": video_url,
            "speechDetected": speech_detected,
            
            # Scores (None when speech_detected is False)
            "overallScore": scores.get("overall_score"),
            "voiceScore": scores.get("voice_score"),
            "bodyLanguageScore": scores.get("body_score"),
            "structureScore": scores.get("content_score"),
            "engagementScore": scores.get("engagement_score"),
            "professionalismScore": scores.get("overall_score"),

            "overall_score": scores.get("overall_score"),
            "voice_score": scores.get("voice_score"),
            "body_score": scores.get("body_score"),
            "content_score": scores.get("content_score"),
            "engagement_score": scores.get("engagement_score"),

            # 6 LLM Coaching Feedback Sections
            "overallSummary": coaching["overallSummary"],
            "thingsDoneWell": coaching["thingsDoneWell"],
            "areasForImprovement": coaching["areasForImprovement"],
            "recommendations": coaching["recommendations"],
            "timeline": coaching["timeline"],
            "transcript": audio_analysis["transcript"],
            "aiQuestions": coaching["aiQuestions"],

            "voiceDetails": audio_analysis,
            "bodyLanguageDetails": body_analysis,
            "debugInfo": debug_info
        }
    }
