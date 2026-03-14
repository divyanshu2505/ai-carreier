"""
Job Search and Application API — Mock job database with skill-based matching
"""
from fastapi import APIRouter, HTTPException
from database import get_db
from models.schemas import JobSearchRequest, ApplicationCreate
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/jobs", tags=["Jobs"])

# Mock job database (would be replaced with real scraping in production)
MOCK_JOBS = [
    {
        "job_id": "j001",
        "company": "Google",
        "position": "Senior Python Developer",
        "platform": "LinkedIn",
        "job_link": "https://linkedin.com/jobs/j001",
        "required_skills": ["python", "django", "aws", "docker", "sql"],
        "job_description": "Build scalable backend systems using Python and cloud technologies.",
    },
    {
        "job_id": "j002",
        "company": "Microsoft",
        "position": "Data Scientist",
        "platform": "Indeed",
        "job_link": "https://indeed.com/jobs/j002",
        "required_skills": ["python", "machine learning", "tensorflow", "sql", "pandas"],
        "job_description": "Develop ML models to drive business insights.",
    },
    {
        "job_id": "j003",
        "company": "Amazon",
        "position": "Full Stack Developer",
        "platform": "Naukri",
        "job_link": "https://naukri.com/jobs/j003",
        "required_skills": ["react", "node.js", "aws", "mongodb", "docker"],
        "job_description": "Build end-to-end features for e-commerce platform.",
    },
    {
        "job_id": "j004",
        "company": "Infosys",
        "position": "Machine Learning Engineer",
        "platform": "Unstop",
        "job_link": "https://unstop.com/jobs/j004",
        "required_skills": ["python", "pytorch", "deep learning", "nlp", "scikit-learn"],
        "job_description": "Create and deploy NLP models for enterprise clients.",
    },
    {
        "job_id": "j005",
        "company": "AgriTech Corp",
        "position": "Agricultural AI Researcher",
        "platform": "LinkedIn",
        "job_link": "https://linkedin.com/jobs/j005",
        "required_skills": ["python", "opencv", "machine learning", "crop management", "gis"],
        "job_description": "Develop AI systems for precision agriculture applications.",
    },
    {
        "job_id": "j006",
        "company": "TCS",
        "position": "Backend Developer",
        "platform": "Naukri",
        "job_link": "https://naukri.com/jobs/j006",
        "required_skills": ["java", "spring boot", "postgresql", "docker", "git"],
        "job_description": "Design and implement microservices for banking applications.",
    },
    {
        "job_id": "j007",
        "company": "Wipro",
        "position": "DevOps Engineer",
        "platform": "Indeed",
        "job_link": "https://indeed.com/jobs/j007",
        "required_skills": ["aws", "kubernetes", "docker", "ci/cd", "terraform", "linux"],
        "job_description": "Manage cloud infrastructure and CI/CD pipelines.",
    },
    {
        "job_id": "j008",
        "company": "Startup AI",
        "position": "Frontend Developer",
        "platform": "Unstop",
        "job_link": "https://unstop.com/jobs/j008",
        "required_skills": ["react", "typescript", "css", "nextjs", "html"],
        "job_description": "Build responsive and accessible UIs using React and Next.js.",
    },
]


def match_jobs(user_skills: list, all_jobs: list) -> list:
    user_skills_lower = [s.lower() for s in user_skills]
    results = []
    for job in all_jobs:
        matched = [s for s in job["required_skills"] if s in user_skills_lower]
        total = len(job["required_skills"])
        pct = round((len(matched) / total) * 100, 1) if total > 0 else 0
        results.append({
            "job_id": job["job_id"],
            "company": job["company"],
            "position": job["position"],
            "platform": job["platform"],
            "job_link": job["job_link"],
            "matched_skills": matched,
            "job_description": job["job_description"],
            "match_percentage": pct,
        })
    results.sort(key=lambda x: x["match_percentage"], reverse=True)
    return results


@router.post("/search")
async def search_jobs(req: JobSearchRequest):
    db = get_db()
    skills = req.skills or []

    # If no skills provided, try to get from user's latest resume
    if not skills and req.user_id:
        resume = await db.resumes.find_one({"user_id": req.user_id}, sort=[("created_at", -1)])
        if resume:
            skills = resume.get("skills", [])

    if not skills:
        return {"jobs": MOCK_JOBS[:5], "message": "Showing top jobs (no skills specified)"}

    matched = match_jobs(skills, MOCK_JOBS)
    # Store jobs in DB
    for job in matched:
        await db.jobs.update_one(
            {"job_id": job["job_id"]},
            {"$set": job},
            upsert=True,
        )
    return {"jobs": matched, "total": len(matched)}


@router.post("/apply")
async def apply_job(req: ApplicationCreate):
    db = get_db()
    # Check if already applied
    existing = await db.applications.find_one({"user_id": req.user_id, "job_id": req.job_id})
    if existing:
        raise HTTPException(status_code=400, detail="Already applied to this job")

    app_id = str(uuid.uuid4())
    app_doc = {
        "application_id": app_id,
        "user_id": req.user_id,
        "job_id": req.job_id,
        "application_status": "Applied",
        "applied_date": datetime.utcnow(),
    }
    await db.applications.insert_one(app_doc)
    return {"message": "Application submitted successfully", "application_id": app_id}


@router.get("/applications/{user_id}")
async def get_applications(user_id: str):
    db = get_db()
    cursor = db.applications.find({"user_id": user_id}).sort("applied_date", -1)
    apps = await cursor.to_list(length=50)
    for app in apps:
        app.pop("_id", None)
        job = await db.jobs.find_one({"job_id": app["job_id"]})
        if job:
            job.pop("_id", None)
            app["job"] = job
    return {"applications": apps}
