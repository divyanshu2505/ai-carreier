"""
Resume Upload and Parsing API
"""
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from database import get_db
from services.nlp_service import extract_skills, extract_education, extract_experience, compute_ats_score
from datetime import datetime
import uuid
import io

router = APIRouter(prefix="/api/resume", tags=["Resume"])


def extract_text_from_pdf(content: bytes) -> str:
    try:
        from pdfminer.high_level import extract_text
        return extract_text(io.BytesIO(content))
    except Exception as e:
        return f"[PDF extraction error: {e}]"


def extract_text_from_docx(content: bytes) -> str:
    try:
        from docx import Document
        doc = Document(io.BytesIO(content))
        return "\n".join([para.text for para in doc.paragraphs])
    except Exception as e:
        return f"[DOCX extraction error: {e}]"


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    user_id: str = Form(...)
):
    db = get_db()
    content = await file.read()
    filename = file.filename.lower()

    # Extract text
    if filename.endswith(".pdf"):
        text = extract_text_from_pdf(content)
    elif filename.endswith(".docx"):
        text = extract_text_from_docx(content)
    else:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files supported")

    if not text.strip():
        raise HTTPException(status_code=422, detail="Could not extract text from file")

    # NLP processing
    skills = extract_skills(text)
    education = extract_education(text)
    experience = extract_experience(text)
    ats_score = compute_ats_score(skills, education, experience, text)

    resume_id = str(uuid.uuid4())
    resume_doc = {
        "resume_id": resume_id,
        "user_id": user_id,
        "resume_file": file.filename,
        "extracted_text": text[:5000],  # store first 5000 chars
        "skills": skills,
        "experience": experience,
        "education": education,
        "ats_score": ats_score,
        "created_at": datetime.utcnow(),
    }
    await db.resumes.insert_one(resume_doc)

    return {
        "resume_id": resume_id,
        "skills": skills,
        "education": education,
        "experience": experience,
        "ats_score": ats_score,
        "message": "Resume processed and stored successfully",
    }


@router.get("/{user_id}")
async def get_resume(user_id: str):
    db = get_db()
    resume = await db.resumes.find_one({"user_id": user_id}, sort=[("created_at", -1)])
    if not resume:
        raise HTTPException(status_code=404, detail="No resume found for this user")
    resume.pop("_id", None)
    return resume
