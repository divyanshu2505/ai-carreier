from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Any
from datetime import datetime


# ─── User Models ────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    user_id: str
    name: str
    email: str
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# ─── Resume Models ───────────────────────────────────────────────────────────
class ResumeOut(BaseModel):
    resume_id: str
    user_id: str
    extracted_text: str
    skills: List[str]
    experience: List[str]
    education: List[str]
    ats_score: float
    created_at: datetime


# ─── Job Models ──────────────────────────────────────────────────────────────
class JobSearchRequest(BaseModel):
    skills: Optional[List[str]] = None
    position: Optional[str] = None
    user_id: Optional[str] = None


class JobOut(BaseModel):
    job_id: str
    company: str
    position: str
    platform: str
    job_link: str
    matched_skills: List[str]
    job_description: str
    match_percentage: float


class ApplicationCreate(BaseModel):
    user_id: str
    job_id: str


class ApplicationOut(BaseModel):
    application_id: str
    user_id: str
    job_id: str
    application_status: str
    applied_date: datetime
    job: Optional[JobOut] = None


# ─── Crop Models ─────────────────────────────────────────────────────────────
class CropAnalysisOut(BaseModel):
    analysis_id: str
    user_id: str
    disease_detected: str
    confidence_score: float
    treatment_suggestion: str
    created_at: datetime


# ─── Irrigation Models ────────────────────────────────────────────────────────
class IrrigationRequest(BaseModel):
    user_id: str
    soil_type: str
    crop_type: str
    weather_data: dict  # e.g. {temperature, humidity, rainfall}


class IrrigationOut(BaseModel):
    record_id: str
    user_id: str
    soil_type: str
    crop_type: str
    weather_data: dict
    irrigation_advice: str
    created_at: datetime


# ─── Learning Models ──────────────────────────────────────────────────────────
class LearningRecommendationOut(BaseModel):
    recommendation_id: str
    user_id: str
    recommended_skills: List[str]
    youtube_videos: List[dict]
    books: List[dict]
    courses: List[dict]
    created_at: datetime


# ─── Chatbot Models ───────────────────────────────────────────────────────────
class ChatMessage(BaseModel):
    message: str
    user_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    intent: str
