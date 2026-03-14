"""
NLP Service — Skill & resume extraction using keyword matching.
"""
import re
from typing import List, Tuple

# Curated tech + domain skill keywords
SKILL_KEYWORDS = [
    # Programming
    "python", "java", "javascript", "typescript", "c++", "c#", "go", "rust",
    "kotlin", "swift", "php", "ruby", "scala", "r", "matlab",
    # Web
    "react", "nextjs", "angular", "vue", "html", "css", "node.js", "express",
    "django", "flask", "fastapi", "spring boot", "asp.net",
    # Data / AI / ML
    "machine learning", "deep learning", "tensorflow", "pytorch", "keras",
    "scikit-learn", "pandas", "numpy", "nlp", "computer vision", "opencv",
    "data science", "data analysis", "sql", "mongodb", "postgresql", "mysql",
    "redis", "elasticsearch",
    # Cloud / DevOps
    "aws", "azure", "gcp", "docker", "kubernetes", "ci/cd", "git", "linux",
    "terraform", "jenkins", "github actions",
    # Agriculture / Domain
    "crop management", "precision agriculture", "soil science", "hydrology",
    "irrigation", "agronomy", "remote sensing", "gis",
    # Soft skills
    "communication", "leadership", "teamwork", "problem solving",
    "project management", "agile", "scrum",
]

EDUCATION_KEYWORDS = [
    "b.tech", "b.e", "b.sc", "m.tech", "m.sc", "mba", "phd", "bachelor",
    "master", "degree", "university", "college", "institute", "school",
    "diploma", "certification", "course",
]

EXPERIENCE_SECTION_HEADERS = [
    "experience", "work experience", "employment", "professional experience",
    "internship", "projects", "work history",
]


def extract_skills(text: str) -> List[str]:
    text_lower = text.lower()
    found = []
    for skill in SKILL_KEYWORDS:
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, text_lower):
            found.append(skill)
    return list(set(found))


def extract_education(text: str) -> List[str]:
    lines = text.split("\n")
    education = []
    in_section = False
    for line in lines:
        line_lower = line.strip().lower()
        if any(kw in line_lower for kw in ["education", "academic"]):
            in_section = True
        if in_section and line.strip():
            if any(kw in line_lower for kw in EDUCATION_KEYWORDS):
                education.append(line.strip())
        if in_section and len(education) > 0 and any(
            h in line_lower for h in EXPERIENCE_SECTION_HEADERS
        ):
            in_section = False
    if not education:
        for line in lines:
            if any(kw in line.lower() for kw in EDUCATION_KEYWORDS):
                education.append(line.strip())
    return education[0:5]


def extract_experience(text: str) -> List[str]:
    lines = text.split("\n")
    experience = []
    in_section = False
    for line in lines:
        line_lower = line.strip().lower()
        if any(h in line_lower for h in EXPERIENCE_SECTION_HEADERS):
            in_section = True
            continue
        if in_section and line.strip():
            if any(stop in line_lower for stop in ["education", "skills", "certifications"]):
                in_section = False
            else:
                experience.append(line.strip())
    return [e for e in experience if len(e) > 10][0:8]


def compute_ats_score(skills: List[str], education: List[str], experience: List[str], text: str) -> float:
    """Score from 0-100 based on completeness."""
    score = 0.0
    score += min(len(skills) * 3, 40)       # up to 40 pts for skills
    score += min(len(education) * 5, 20)    # up to 20 pts for education
    score += min(len(experience) * 3, 25)   # up to 25 pts for experience
    keywords = ["summary", "objective", "project", "achievement", "award"]
    kw_hits = sum(1 for kw in keywords if kw in text.lower())
    score += min(kw_hits * 3, 15)           # up to 15 pts for extras
    return float(round(min(score, 100.0), 2))
