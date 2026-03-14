# AI Career & Agriculture Platform

A full-stack AI-powered web application combining **career automation**, **agriculture intelligence**, and **personalized learning**.

## 🔧 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router, TypeScript) |
| Backend | Python FastAPI (async) |
| Database | MongoDB Atlas (Motor async driver) |
| AI/NLP | spaCy, rule-based ML, Google Gemini API |
| Auth | JWT + bcrypt |
| Deployment | Frontend: Vercel · Backend: Render/Railway |

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend

# Copy env and fill in your values
cp .env.example .env

# Create virtual environment
python -m venv venv
venv\Scripts\activate       # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Run server
uvicorn main:app --reload
# → http://localhost:8000
# → Swagger docs: http://localhost:8000/docs
```

### 2. Frontend Setup

```bash
cd frontend

# Copy env
cp .env.local.example .env.local   # or already created

# Install & run
npm install
npm run dev
# → http://localhost:3000
```

---

## 🔑 Environment Variables

### Backend (`backend/.env`)

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/ai_platform
DATABASE_NAME=ai_platform
SECRET_KEY=your-super-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
GEMINI_API_KEY=your-gemini-api-key    # optional — chatbot falls back if missing
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

> For production, set `NEXT_PUBLIC_API_URL` to your Render/Railway backend URL.

---

## 📦 MongoDB Collections

| Collection | Description |
|---|---|
| `users` | User accounts |
| `resumes` | Parsed resume data with skills & ATS score |
| `jobs` | Job listings with matched skills |
| `applications` | Job applications per user |
| `crop_analysis` | Crop disease detection results |
| `irrigation_recommendations` | Irrigation advice records |
| `learning_recommendations` | Personalized course recommendations |

---

## 🌐 API Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login → JWT |
| POST | `/api/resume/upload` | Upload PDF/DOCX → parse |
| GET | `/api/resume/{user_id}` | Get resume data |
| POST | `/api/jobs/search` | Search jobs by skills |
| POST | `/api/jobs/apply` | Apply to a job |
| GET | `/api/jobs/applications/{user_id}` | My applications |
| POST | `/api/crop/analyze` | Crop disease detection |
| GET | `/api/crop/history/{user_id}` | Crop analysis history |
| POST | `/api/irrigation/recommend` | Get irrigation plan |
| GET | `/api/irrigation/history/{user_id}` | Irrigation history |
| POST | `/api/learning/recommend` | Generate learning recs |
| GET | `/api/learning/{user_id}` | Get saved recs |
| POST | `/api/chatbot/message` | AI chat |

---

## ☁️ Deployment

### Frontend → Vercel
```bash
cd frontend
npx vercel --prod
# Set env: NEXT_PUBLIC_API_URL=https://your-backend.railway.app
```

### Backend → Render / Railway
- Root directory: `backend/`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- Set all environment variables in the dashboard
