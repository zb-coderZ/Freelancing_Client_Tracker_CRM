from motor.motor_asyncio import AsyncIOMotorClient

from app.config import settings

client = AsyncIOMotorClient(settings.mongo_uri)
db = client[settings.database_name]

users_collection = db["users"]
clients_collection = db["clients"]
followups_collection = db["followups"]
activities_collection = db["activities"]
notes_collection = db["notes"]


async def ensure_indexes():
    await users_collection.create_index("email", unique=True)
    await clients_collection.create_index([("owner_id", 1), ("status", 1)])
    await clients_collection.create_index([("owner_id", 1), ("business_name", 1)])
    await followups_collection.create_index([("owner_id", 1), ("follow_up_date", 1)])
    await activities_collection.create_index([("owner_id", 1), ("created_at", -1)])
