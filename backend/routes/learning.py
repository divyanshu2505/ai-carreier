"""
Learning Recommendation API — Skill gap analysis + course/resource recommendations
"""
from fastapi import APIRouter, HTTPException
from database import get_db
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/learning", tags=["Learning"])

# Curated learning resources by skill
LEARNING_DB = {
    "python": {
        "youtube": [
            {"title": "Python Full Course for Beginners", "channel": "Programming with Mosh", "url": "https://youtube.com/watch?v=_uQrJ0TkZlc"},
            {"title": "Python Tutorial - Python Full Course for Beginners", "channel": "freeCodeCamp", "url": "https://youtube.com/watch?v=rfscVS0vtbw"},
        ],
        "books": [
            {"title": "Automate the Boring Stuff with Python", "author": "Al Sweigart", "url": "https://automatetheboringstuff.com"},
            {"title": "Python Crash Course", "author": "Eric Matthes"},
        ],
        "courses": [
            {"title": "Python Bootcamp", "platform": "Udemy", "url": "https://udemy.com/course/complete-python-bootcamp/"},
            {"title": "Python for Everybody", "platform": "Coursera", "url": "https://coursera.org/specializations/python"},
        ],
    },
    "machine learning": {
        "youtube": [
            {"title": "Machine Learning Full Course", "channel": "Simplilearn", "url": "https://youtube.com/watch?v=GwIo3gDZCVQ"},
            {"title": "ML Zero to Hero", "channel": "TensorFlow", "url": "https://youtube.com/playlist?list=PLQY2H8rRoyvwLbzbnKJ59NkZvQAW9wLbx"},
        ],
        "books": [
            {"title": "Hands-On Machine Learning with Scikit-Learn & TensorFlow", "author": "Aurélien Géron"},
            {"title": "Pattern Recognition and Machine Learning", "author": "Christopher Bishop"},
        ],
        "courses": [
            {"title": "Machine Learning Specialization", "platform": "Coursera (Andrew Ng)", "url": "https://coursera.org/specializations/machine-learning-introduction"},
            {"title": "Machine Learning A-Z", "platform": "Udemy", "url": "https://udemy.com/course/machinelearning/"},
        ],
    },
    "react": {
        "youtube": [
            {"title": "React JS Full Course", "channel": "Dave Gray", "url": "https://youtube.com/watch?v=RVFAyFWO4go"},
            {"title": "React Tutorial for Beginners", "channel": "Net Ninja", "url": "https://youtube.com/watch?v=j942wKiXFu8"},
        ],
        "books": [
            {"title": "Learning React", "author": "Alex Banks & Eve Porcello"},
            {"title": "React in Action", "author": "Mark Tielens Thomas"},
        ],
        "courses": [
            {"title": "The Complete React Developer Course", "platform": "Udemy", "url": "https://udemy.com/course/react-2nd-edition/"},
            {"title": "React - The Complete Guide", "platform": "Udemy", "url": "https://udemy.com/course/react-the-complete-guide-incl-redux/"},
        ],
    },
    "aws": {
        "youtube": [
            {"title": "AWS Full Course 2024", "channel": "freeCodeCamp", "url": "https://youtube.com/watch?v=ulprqHHWlng"},
        ],
        "books": [
            {"title": "AWS Certified Solutions Architect Study Guide", "author": "Ben Piper"},
        ],
        "courses": [
            {"title": "AWS Certified Cloud Practitioner", "platform": "Udemy", "url": "https://udemy.com/course/aws-certified-cloud-practitioner-new/"},
            {"title": "AWS Fundamentals", "platform": "Coursera", "url": "https://coursera.org/specializations/aws-fundamentals"},
        ],
    },
    "docker": {
        "youtube": [
            {"title": "Docker Tutorial for Beginners", "channel": "TechWorld with Nana", "url": "https://youtube.com/watch?v=3c-iBn73dDE"},
        ],
        "books": [
            {"title": "Docker Deep Dive", "author": "Nigel Poulton"},
        ],
        "courses": [
            {"title": "Docker & Kubernetes: The Practical Guide", "platform": "Udemy", "url": "https://udemy.com/course/docker-kubernetes-the-practical-guide/"},
        ],
    },
}

DEFAULT_RESOURCES = {
    "youtube": [
        {"title": "CS50 - Introduction to Computer Science", "channel": "Harvard", "url": "https://youtube.com/c/cs50"},
    ],
    "books": [
        {"title": "Clean Code", "author": "Robert C. Martin"},
    ],
    "courses": [
        {"title": "The Missing Semester of Your CS Education", "platform": "MIT OpenCourseWare", "url": "https://missing.csail.mit.edu"},
    ],
}


def get_recommendations(skills: list) -> dict:
    all_yt, all_books, all_courses, recommended_skills = [], [], [], []

    for skill in skills:
        matched = LEARNING_DB.get(skill.lower())
        if matched:
            recommended_skills.append(skill)
            all_yt.extend(matched.get("youtube", []))
            all_books.extend(matched.get("books", []))
            all_courses.extend(matched.get("courses", []))

    if not all_yt:
        all_yt = DEFAULT_RESOURCES["youtube"]
    if not all_books:
        all_books = DEFAULT_RESOURCES["books"]
    if not all_courses:
        all_courses = DEFAULT_RESOURCES["courses"]

    return {
        "recommended_skills": recommended_skills or skills[:5],
        "youtube_videos": all_yt[:6],
        "books": all_books[:4],
        "courses": all_courses[:6],
    }


@router.post("/recommend")
async def recommend_learning(user_id: str, skills: list = None):
    db = get_db()
    if not skills:
        resume = await db.resumes.find_one({"user_id": user_id}, sort=[("created_at", -1)])
        if resume:
            skills = resume.get("skills", [])
        else:
            raise HTTPException(status_code=404, detail="No resume found. Upload a resume first.")

    recs = get_recommendations(skills)
    rec_id = str(uuid.uuid4())
    doc = {
        "recommendation_id": rec_id,
        "user_id": user_id,
        **recs,
        "created_at": datetime.utcnow(),
    }
    await db.learning_recommendations.insert_one(doc)

    return {"recommendation_id": rec_id, **recs}


@router.get("/{user_id}")
async def get_recommendations_for_user(user_id: str):
    db = get_db()
    cursor = db.learning_recommendations.find({"user_id": user_id}).sort("created_at", -1)
    recs = await cursor.to_list(length=10)
    for r in recs:
        r.pop("_id", None)
    if not recs:
        # Return defaults if nothing found
        return {"recommendations": [], "message": "No recommendations yet. Upload a resume to get started."}
    return {"recommendations": recs}
