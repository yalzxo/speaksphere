import datetime
from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from backend.database.connection import Base

class UserModel(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    avatar_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    sessions = relationship("SessionModel", back_populates="user", cascade="all, delete-orphan")

class SessionModel(Base):
    __tablename__ = "sessions"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    mode = Column(String, nullable=False)
    environment = Column(String, nullable=False)
    audience_type = Column(String, nullable=False)
    audience_size = Column(Integer, nullable=False)
    duration_seconds = Column(Float, nullable=False)
    video_path = Column(String, nullable=True)
    audio_path = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("UserModel", back_populates="sessions")
    report = relationship("ReportModel", back_populates="session", uselist=False, cascade="all, delete-orphan")
    timeline_events = relationship("TimelineModel", back_populates="session", cascade="all, delete-orphan")

class ReportModel(Base):
    __tablename__ = "reports"

    id = Column(String, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False)
    
    overall_score = Column(Integer, nullable=True)
    voice_score = Column(Integer, nullable=True)
    body_language_score = Column(Integer, nullable=True)
    structure_score = Column(Integer, nullable=True)
    engagement_score = Column(Integer, nullable=True)
    professionalism_score = Column(Integer, nullable=True)

    overall_summary = Column(Text, nullable=False)
    things_done_well = Column(Text, nullable=False)  # JSON String list
    areas_for_improvement = Column(Text, nullable=False)  # JSON String list
    recommendations = Column(Text, nullable=False)  # JSON String list

    voice_details_json = Column(Text, nullable=False)
    body_details_json = Column(Text, nullable=False)
    transcript = Column(Text, nullable=False)
    ai_questions_json = Column(Text, nullable=False)

    session = relationship("SessionModel", back_populates="report")

class TimelineModel(Base):
    __tablename__ = "timeline_events"

    id = Column(String, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False)
    start_timestamp = Column(Float, nullable=False)
    end_timestamp = Column(Float, nullable=False)
    title = Column(String, nullable=False)
    event_description = Column(Text, nullable=False)
    metric_tag = Column(String, nullable=False)
    event_type = Column(String, nullable=False)

    session = relationship("SessionModel", back_populates="timeline_events")
