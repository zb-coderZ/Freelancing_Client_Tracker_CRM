from datetime import datetime, timezone

from app.database import activities_collection


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def serialize_id(doc: dict) -> dict:
    doc["id"] = str(doc["_id"])
    del doc["_id"]
    return doc


async def log_activity(owner_id: str, action: str, description: str, client_id: str = None, client_name: str = None):
    await activities_collection.insert_one(
        {
            "owner_id": owner_id,
            "client_id": client_id,
            "client_name": client_name,
            "action": action,
            "description": description,
            "created_at": now_iso(),
        }
    )
