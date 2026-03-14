"""
Irrigation Recommendation API — Rule-based ML system
"""
from fastapi import APIRouter, HTTPException
from database import get_db
from models.schemas import IrrigationRequest
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/irrigation", tags=["Agriculture - Irrigation"])

# Rule-based irrigation knowledge base
IRRIGATION_RULES = {
    ("sandy", "rice"): {
        "frequency": "Every 2 days",
        "depth": "50mm per session",
        "method": "Drip irrigation recommended",
        "notes": "Sandy soil has poor water retention. Rice needs consistent moisture.",
    },
    ("clay", "wheat"): {
        "frequency": "Every 7 days",
        "depth": "40mm per session",
        "method": "Surface/furrow irrigation",
        "notes": "Clay retains water well. Over-watering risks waterlogging for wheat.",
    },
    ("loamy", "maize"): {
        "frequency": "Every 4 days",
        "depth": "45mm per session",
        "method": "Sprinkler irrigation",
        "notes": "Loamy soil is ideal for maize. Uniform distribution recommended.",
    },
    ("sandy loam", "tomato"): {
        "frequency": "Every 3 days",
        "depth": "30mm per session",
        "method": "Drip irrigation",
        "notes": "Consistent moisture critical during flowering and fruit set.",
    },
    ("clay loam", "soybean"): {
        "frequency": "Every 5 days",
        "depth": "35mm per session",
        "method": "Subsurface drip",
        "notes": "Avoid waterlogging. Soybean is sensitive to excess moisture.",
    },
}

DEFAULT_RULE = {
    "frequency": "Every 4-5 days",
    "depth": "40mm per session",
    "method": "Drip or sprinkler",
    "notes": "Monitor soil moisture and adjust based on weather conditions.",
}


def get_irrigation_advice(soil_type: str, crop_type: str, weather: dict) -> str:
    key = (soil_type.lower(), crop_type.lower())
    rule = IRRIGATION_RULES.get(key, DEFAULT_RULE)

    temp = weather.get("temperature", 25)
    humidity = weather.get("humidity", 60)
    rainfall = weather.get("rainfall", 0)

    # Adjust for weather
    freq_note = ""
    if rainfall > 10:
        freq_note = " (Reduce irrigation — recent rainfall detected)"
    elif temp > 35:
        freq_note = " (Increase frequency — high temperature stress)"
    elif humidity < 40:
        freq_note = " (Increase slightly — low humidity)"

    advice = f"""🌾 **Irrigation Plan for {crop_type.title()} on {soil_type.title()} Soil**

📅 **Frequency**: {rule['frequency']}{freq_note}
💧 **Water Depth**: {rule['depth']}
🔧 **Method**: {rule['method']}
📌 **Notes**: {rule['notes']}

🌤️ **Weather Adjustment**:
- Temperature: {temp}°C {'(Hot — monitor closely)' if temp > 30 else '(Normal)'}
- Humidity: {humidity}% {'(Low — increase water)' if humidity < 40 else '(Adequate)'}
- Rainfall: {rainfall}mm {'(Skip irrigation today)' if rainfall > 15 else '(Proceed as planned)'}
"""
    return advice


@router.post("/recommend")
async def recommend_irrigation(req: IrrigationRequest):
    db = get_db()
    advice = get_irrigation_advice(req.soil_type, req.crop_type, req.weather_data)

    record_id = str(uuid.uuid4())
    doc = {
        "record_id": record_id,
        "user_id": req.user_id,
        "soil_type": req.soil_type,
        "crop_type": req.crop_type,
        "weather_data": req.weather_data,
        "irrigation_advice": advice,
        "created_at": datetime.utcnow(),
    }
    await db.irrigation_recommendations.insert_one(doc)

    return {
        "record_id": record_id,
        "advice": advice,
        "soil_type": req.soil_type,
        "crop_type": req.crop_type,
    }


@router.get("/history/{user_id}")
async def get_irrigation_history(user_id: str):
    db = get_db()
    cursor = db.irrigation_recommendations.find({"user_id": user_id}).sort("created_at", -1)
    records = await cursor.to_list(length=20)
    for r in records:
        r.pop("_id", None)
    return {"history": records}
