from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "ai_platform")

client: AsyncIOMotorClient = None
db = None


async def connect_db():
    global client, db
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client[DATABASE_NAME]
    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.resumes.create_index("user_id")
    await db.jobs.create_index("job_id", unique=True)
    await db.applications.create_index([("user_id", 1), ("job_id", 1)])
    await db.crop_analysis.create_index("user_id")
    await db.irrigation_recommendations.create_index("user_id")
    await db.learning_recommendations.create_index("user_id")
    print("✅ Connected to MongoDB Atlas")


async def close_db():
    global client
    if client:
        client.close()
        print("🔌 Disconnected from MongoDB")


def get_db():
    return db
