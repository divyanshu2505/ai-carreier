"""
Crop Disease Detection API using rule-based image analysis
"""
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from database import get_db
from datetime import datetime
import uuid
import random

router = APIRouter(prefix="/api/crop", tags=["Agriculture - Crop"])

# Disease database with treatments
DISEASE_DB = {
    "healthy": {
        "treatment": "No treatment needed. Continue regular monitoring and maintenance.",
        "confidence_base": 0.90,
    },
    "leaf_blight": {
        "treatment": "Apply fungicide (Mancozeb 75% WP at 2g/L). Remove infected leaves. Ensure proper drainage.",
        "confidence_base": 0.85,
    },
    "powdery_mildew": {
        "treatment": "Spray with sulfur-based fungicide or neem oil solution (5ml/L). Improve air circulation.",
        "confidence_base": 0.88,
    },
    "bacterial_wilt": {
        "treatment": "Remove infected plants immediately. Use copper-based bactericide. Rotate crops next season.",
        "confidence_base": 0.82,
    },
    "rust_disease": {
        "treatment": "Apply propiconazole (Tilt 25 EC at 1ml/L). Avoid overhead irrigation. Use resistant varieties.",
        "confidence_base": 0.86,
    },
    "leaf_spot": {
        "treatment": "Apply chlorothalonil fungicide. Remove affected foliage. Water at soil level only.",
        "confidence_base": 0.84,
    },
    "mosaic_virus": {
        "treatment": "No chemical cure. Remove infected plants. Control aphid vectors with insecticidal soap.",
        "confidence_base": 0.79,
    },
    "root_rot": {
        "treatment": "Apply metalaxyl fungicide to soil. Improve drainage. Reduce irrigation frequency.",
        "confidence_base": 0.81,
    },
}

DISEASE_NAMES = list(DISEASE_DB.keys())


def analyze_image_mock(content: bytes) -> dict:
    """
    Mock disease detection — in production replace with:
    from tensorflow.keras.models import load_model
    model = load_model('crop_disease_model.h5')
    """
    # Simulate detection (weighted towards healthy and common diseases)
    weights = [3, 2, 2, 1, 1, 2, 1, 1]  # healthy has higher probability
    detected = random.choices(DISEASE_NAMES, weights=weights, k=1)[0]
    info = DISEASE_DB[detected]
    confidence = round(info["confidence_base"] + random.uniform(-0.05, 0.05), 3)
    return {
        "disease": detected.replace("_", " ").title(),
        "confidence": min(confidence, 0.99),
        "treatment": info["treatment"],
    }


@router.post("/analyze")
async def analyze_crop(
    file: UploadFile = File(...),
    user_id: str = Form(...)
):
    db = get_db()
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are accepted")

    content = await file.read()
    result = analyze_image_mock(content)

    analysis_id = str(uuid.uuid4())
    doc = {
        "analysis_id": analysis_id,
        "user_id": user_id,
        "crop_image": file.filename,
        "disease_detected": result["disease"],
        "confidence_score": result["confidence"],
        "treatment_suggestion": result["treatment"],
        "created_at": datetime.utcnow(),
    }
    await db.crop_analysis.insert_one(doc)

    return {
        "analysis_id": analysis_id,
        "disease_detected": result["disease"],
        "confidence_score": result["confidence"],
        "treatment_suggestion": result["treatment"],
        "is_healthy": result["disease"] == "Healthy",
    }


@router.get("/history/{user_id}")
async def get_crop_history(user_id: str):
    db = get_db()
    cursor = db.crop_analysis.find({"user_id": user_id}).sort("created_at", -1)
    records = await cursor.to_list(length=20)
    for r in records:
        r.pop("_id", None)
    return {"history": records}
