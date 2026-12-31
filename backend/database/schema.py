from pydantic import BaseModel, EmailStr
from typing import List, Dict, Any, Optional

class UserRegisterSchema(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLoginSchema(BaseModel):
    email: EmailStr
    password: str

class TokenResponseSchema(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

class UserProfileSchema(BaseModel):
    id: str
    name: str
    email: str
    avatar_url: Optional[str] = None
    created_at: str

class TimelineItemSchema(BaseModel):
    id: Optional[str] = None
    startTimestamp: float
    endTimestamp: float
    timeFormatted: str
    title: str
    eventDescription: str
    metricTag: str
    eventType: str

class AIQuestionSchema(BaseModel):
    id: str
    personaName: str
    personaRole: str
    question: str
    sampleAnswerHint: str
    userAnswerText: Optional[str] = None
    answerScore: Optional[int] = None
    aiFeedback: Optional[str] = None

class SessionReportResponseSchema(BaseModel):
    id: str
    sessionId: str
    date: str
    title: str
    mode: str
    environment: str
    audienceType: str
    audienceSize: int
    durationSeconds: float
    videoUrl: Optional[str] = None
    audioUrl: Optional[str] = None

    overallScore: int
    voiceScore: int
    bodyLanguageScore: int
    structureScore: int
    engagementScore: int
    professionalismScore: int

    overallSummary: str
    thingsDoneWell: List[str]
    areasForImprovement: List[str]
    recommendations: List[str]

    voiceDetails: Dict[str, Any]
    bodyLanguageDetails: Dict[str, Any]

    timeline: List[TimelineItemSchema]
    transcript: str
    aiQuestions: List[AIQuestionSchema]

class SpeechProcessRequestSchema(BaseModel):
    sessionId: Optional[str] = None
    mode: str
    environment: str
    audienceType: str
    audienceSize: int
    durationSeconds: float
    speechTitle: str
    transcript: str
    rawVisionMetrics: Optional[Dict[str, Any]] = None
    rawAudioMetrics: Optional[Dict[str, Any]] = None
    videoUrl: Optional[str] = None

class AnswerEvaluateRequestSchema(BaseModel):
    questionId: str
    question: str
    userAnswerText: str
    mode: str
