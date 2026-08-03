from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends

from app.database import activities_collection, clients_collection, followups_collection
from app.dependencies import get_current_user
from app.utils.helpers import serialize_id

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

STATUSES = [
    "New Lead",
    "Contacted",
    "Follow Up",
    "Meeting Scheduled",
    "Proposal Sent",
    "Converted",
    "Rejected",
]


@router.get("", response_model=dict)
async def get_dashboard(current_user: dict = Depends(get_current_user)):
    owner_id = current_user["id"]

    pipeline = [
        {"$match": {"owner_id": owner_id}},
        {"$group": {"_id": "$status", "count": {"$sum": 1}}},
    ]
    counts = {row["_id"]: row["count"] for row in await clients_collection.aggregate(pipeline).to_list(None)}

    status_counts = {status: counts.get(status, 0) for status in STATUSES}
    total_clients = sum(status_counts.values())
    converted = status_counts.get("Converted", 0)
    rejected = status_counts.get("Rejected", 0)
    active_leads = total_clients - converted - rejected
    conversion_rate = round((converted / total_clients) * 100, 1) if total_clients else 0.0

    today_str = datetime.now(timezone.utc).date().isoformat()
    upcoming_cursor = (
        followups_collection.find(
            {
                "owner_id": owner_id,
                "completed": False,
                "follow_up_date": {"$gte": today_str},
            }
        )
        .sort("follow_up_date", 1)
        .limit(5)
    )

    upcoming = []
    async for doc in upcoming_cursor:
        client = await clients_collection.find_one({"_id": ObjectId(doc["client_id"])})
        doc["client_name"] = client["business_name"] if client else "Unknown"
        upcoming.append(serialize_id(doc))

    recent_activity = []
    cursor = activities_collection.find({"owner_id": owner_id}).sort("created_at", -1).limit(8)
    async for doc in cursor:
        recent_activity.append(serialize_id(doc))

    return {
        "status_counts": status_counts,
        "total_clients": total_clients,
        "active_leads": active_leads,
        "converted_clients": converted,
        "rejected_leads": rejected,
        "conversion_rate": conversion_rate,
        "upcoming_followups": upcoming,
        "recent_activity": recent_activity,
    }
