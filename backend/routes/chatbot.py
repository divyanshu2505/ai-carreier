"""
AI Chatbot API — Gemini-powered with intelligent intent detection and fallback responses
"""
from fastapi import APIRouter
from models.schemas import ChatMessage, ChatResponse
from database import get_db
from dotenv import load_dotenv
import os

load_dotenv()

router = APIRouter(prefix="/api/chatbot", tags=["AI Chatbot"])

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

INTENT_PATTERNS = {
    "job_search": ["find job", "search job", "job opening", "hiring", "vacancy", "position available"],
    "resume": ["resume", "cv", "ats score", "skills", "parse resume", "upload resume"],
    "agriculture": ["crop", "disease", "plant", "soil", "irrigation", "farming", "agriculture", "fertilizer"],
    "learning": ["learn", "course", "tutorial", "book", "youtube", "study", "improve skills"],
    "mock_interview": ["interview", "mock interview", "practice", "question", "prepare"],
    "greeting": ["hello", "hi", "hey", "good morning", "good evening", "how are you"],
}

FALLBACK_RESPONSES = {
    "job_search": """I can help you find jobs! Here's what I can do:
🔍 **Search Jobs**: Go to the **Jobs** section and click "Search Jobs" to find positions matching your skills.
📝 **Auto-Apply**: After searching, click "Apply" on any job to track your application.
💡 **Tip**: Upload your resume first so I can match the best jobs to your skills!""",

    "resume": """Here's how to use the Resume Analyzer:
📤 **Upload**: Go to **Resume Analyzer** and drag-drop your PDF or DOCX file.
🧠 **Analysis**: I'll extract your skills, education, and experience automatically.
📊 **ATS Score**: You'll get an ATS score (0-100) showing how resume-friendly your document is.
✨ **Tip**: Include clear section headers like "Education", "Experience", and "Skills" for better parsing.""",

    "agriculture": """I can help with agricultural AI:
🌿 **Crop Disease Detection**: Upload a crop photo in the **Crop Disease** section.
💧 **Irrigation Advisor**: Enter your soil type, crop, and weather data for smart irrigation plans.
🌾 **Tip**: Take close-up, well-lit photos for better disease detection accuracy.""",

    "learning": """Here are your learning resources:
📚 **Go to Learning Recommendations** for personalized YouTube videos, books, and courses.
🎯 Your recommendations are based on your resume skills.
💡 **Popular resources**: Python (Coursera), ML (Andrew Ng), React (Udemy), AWS (freeCodeCamp)""",

    "mock_interview": """Let's practice! Here are some common interview questions:

**Technical:**
1. Explain the difference between supervised and unsupervised learning.
2. What is RESTful API design? Can you explain the principles?
3. How would you optimize a slow database query?

**Behavioral:**
1. Tell me about a challenging project you worked on.
2. How do you handle tight deadlines?
3. Describe a time when you had to learn something quickly.

Reply with your answer and I'll provide feedback! 🎤""",

    "greeting": """Hello! 👋 I'm your **AI Career & Agriculture Assistant**! I can help you:
- 🔍 **Search & Apply for Jobs** — find roles matching your skills
- 📄 **Analyze Resumes** — extract skills and compute ATS score
- 🌿 **Detect Crop Diseases** — upload a plant photo for diagnosis
- 💧 **Irrigation Planning** — get smart watering recommendations
- 📚 **Learn New Skills** — personalized course & video recommendations
- 🎤 **Mock Interviews** — practice with AI-generated questions

What would you like to do today?""",

    "default": """I'm here to assist with your career and agricultural needs! 🤖

You can ask me about:
- Finding and applying for jobs
- Analyzing your resume
- Crop disease detection
- Irrigation recommendations
- Learning new skills
- Mock interview practice

What would you like help with?""",
}


def detect_intent(message: str) -> str:
    msg_lower = message.lower()
    for intent, patterns in INTENT_PATTERNS.items():
        if any(p in msg_lower for p in patterns):
            return intent
    return "default"


async def get_gemini_response(message: str, intent: str) -> str:
    if not GEMINI_API_KEY:
        return None
    try:
        import google.generativeai as genai
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-1.5-flash")
        system_ctx = (
            "You are an AI assistant for a Career & Agriculture platform. "
            "Help users with: job searching, resume analysis, crop disease detection, "
            "irrigation planning, skill learning, and mock interviews. "
            "Be concise, friendly, and practical. Use emojis sparingly."
        )
        response = model.generate_content(f"{system_ctx}\n\nUser: {message}")
        return response.text
    except Exception:
        return None


@router.post("/message", response_model=ChatResponse)
async def chat(msg: ChatMessage):
    intent = detect_intent(msg.message)

    # Try Gemini first
    gemini_resp = await get_gemini_response(msg.message, intent)
    if gemini_resp:
        return ChatResponse(response=gemini_resp, intent=intent)

    # Fallback to curated responses
    response = FALLBACK_RESPONSES.get(intent, FALLBACK_RESPONSES["default"])
    return ChatResponse(response=response, intent=intent)
