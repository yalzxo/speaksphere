import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.database.connection import get_db
from backend.database.models import UserModel, SessionModel, ReportModel, TimelineModel
from backend.routers.auth import get_current_user

router = APIRouter(prefix="/api/sessions", tags=["Sessions & Reports"])

@router.get("")
def list_user_sessions(
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    sessions = (
        db.query(SessionModel)
        .filter(SessionModel.user_id == current_user.id)
        .order_by(SessionModel.created_at.desc())
        .all()
    )

    result = []
    for s in sessions:
        rep = s.report
        result.append({
            "id": s.id,
            "date": s.created_at.isoformat(),
            "title": s.title,
            "mode": s.mode,
            "environment": s.environment,
            "audienceType": s.audience_type,
            "audienceSize": s.audience_size,
            "durationSeconds": s.duration_seconds,
            "overallScore": rep.overall_score if rep else 80,
            "voiceScore": rep.voice_score if rep else 80,
            "bodyLanguageScore": rep.body_language_score if rep else 80,
            "structureScore": rep.structure_score if rep else 80,
            "videoUrl": s.video_path,
            "audioUrl": s.audio_path
        })

    return {"sessions": result}

@router.get("/{session_id}")
def get_session_detail(
    session_id: str,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session_obj = (
        db.query(SessionModel)
        .filter(SessionModel.id == session_id, SessionModel.user_id == current_user.id)
        .first()
    )
    if not session_obj:
        raise HTTPException(status_code=404, detail="Session not found")

    rep = session_obj.report
    if not rep:
        raise HTTPException(status_code=404, detail="Report not found for this session")

    # Fetch timeline events
    timeline_events = (
        db.query(TimelineModel)
        .filter(TimelineModel.session_id == session_id)
        .order_by(TimelineModel.start_timestamp.asc())
        .all()
    )

    timeline_list = [
        {
            "id": t.id,
            "startTimestamp": t.start_timestamp,
            "endTimestamp": t.end_timestamp,
            "timeFormatted": f"{int(t.start_timestamp // 60):02d}:{int(t.start_timestamp % 60):02d}",
            "title": t.title,
            "eventDescription": t.event_description,
            "metricTag": t.metric_tag,
            "eventType": t.event_type
        }
        for t in timeline_events
    ]

    return {
        "id": rep.id,
        "sessionId": session_obj.id,
        "date": session_obj.created_at.isoformat(),
        "title": session_obj.title,
        "mode": session_obj.mode,
        "environment": session_obj.environment,
        "audienceType": session_obj.audience_type,
        "audienceSize": session_obj.audience_size,
        "durationSeconds": session_obj.duration_seconds,
        "videoUrl": session_obj.video_path,
        "audioUrl": session_obj.audio_path,
        "overallScore": rep.overall_score,
        "voiceScore": rep.voice_score,
        "bodyLanguageScore": rep.body_language_score,
        "structureScore": rep.structure_score,
        "engagementScore": rep.engagement_score,
        "professionalismScore": rep.professionalism_score,
        "overallSummary": rep.overall_summary,
        "thingsDoneWell": json.loads(rep.things_done_well),
        "areasForImprovement": json.loads(rep.areas_for_improvement),
        "recommendations": json.loads(rep.recommendations),
        "voiceDetails": json.loads(rep.voice_details_json),
        "bodyLanguageDetails": json.loads(rep.body_details_json),
        "timeline": timeline_list,
        "transcript": rep.transcript,
        "aiQuestions": json.loads(rep.ai_questions_json)
    }

@router.delete("/{session_id}")
def delete_session(
    session_id: str,
    current_user: UserModel = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session_obj = (
        db.query(SessionModel)
        .filter(SessionModel.id == session_id, SessionModel.user_id == current_user.id)
        .first()
    )
    if not session_obj:
        raise HTTPException(status_code=404, detail="Session not found")

    db.delete(session_obj)
    db.commit()
    return {"success": True, "message": "Session deleted"}
