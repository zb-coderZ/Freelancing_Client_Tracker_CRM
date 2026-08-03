from datetime import datetime, timezone
from typing import Optional

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Query

from app.database import clients_collection, followups_collection
from app.dependencies import get_current_user
from app.schemas.followup import FollowUpCreate, FollowUpUpdate
from app.utils.helpers import log_activity, now_iso, serialize_id

router = APIRouter(prefix="/api/followups", tags=["Follow-ups"])


def to_object_id(id_str: str) -> ObjectId:
    try:
        return ObjectId(id_str)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid follow-up id")


@router.get("", response_model=list)
async def list_followups(
    filter: Optional[str] = Query(None, pattern="^(today|overdue|upcoming|completed|all)$"),
    current_user: dict = Depends(get_current_user),
):
    query = {"owner_id": current_user["id"]}
    today_str = datetime.now(timezone.utc).date().isoformat()

    if filter == "today":
        query["follow_up_date"] = today_str
        query["completed"] = False
    elif filter == "overdue":
        query["follow_up_date"] = {"$lt": today_str}
        query["completed"] = False
    elif filter == "upcoming":
        query["follow_up_date"] = {"$gt": today_str}
        query["completed"] = False
    elif filter == "completed":
        query["completed"] = True
    # "all" or None -> no extra filter

    results = []
    cursor = followups_collection.find(query).sort("follow_up_date", 1)
    async for doc in cursor:
        client = await clients_collection.find_one({"_id": ObjectId(doc["client_id"])})
        doc["client_name"] = client["business_name"] if client else "Unknown"
        results.append(serialize_id(doc))
    return results


@router.post("", response_model=dict, status_code=201)
async def create_followup(payload: FollowUpCreate, current_user: dict = Depends(get_current_user)):
    client = await clients_collection.find_one({"_id": to_object_id(payload.client_id), "owner_id": current_user["id"]})
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    doc = payload.model_dump()
    doc["owner_id"] = current_user["id"]
    doc["completed"] = False
    doc["created_at"] = now_iso()

    result = await followups_collection.insert_one(doc)
    doc["_id"] = result.inserted_id
    doc["client_name"] = client["business_name"]

    await log_activity(
        current_user["id"],
        "Follow-up Scheduled",
        f"Follow-up set for '{client['business_name']}' on {payload.follow_up_date}",
        payload.client_id,
        client["business_name"],
    )
    return serialize_id(doc)


@router.put("/{followup_id}", response_model=dict)
async def update_followup(followup_id: str, payload: FollowUpUpdate, current_user: dict = Depends(get_current_user)):
    oid = to_object_id(followup_id)
    existing = await followups_collection.find_one({"_id": oid, "owner_id": current_user["id"]})
    if not existing:
        raise HTTPException(status_code=404, detail="Follow-up not found")

    update_data = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    await followups_collection.update_one({"_id": oid}, {"$set": update_data})

    if update_data.get("completed") is True and not existing.get("completed"):
        client = await clients_collection.find_one({"_id": ObjectId(existing["client_id"])})
        await log_activity(
            current_user["id"],
            "Follow-up Completed",
            f"Marked follow-up completed for '{client['business_name'] if client else 'client'}'",
            existing["client_id"],
            client["business_name"] if client else None,
        )

    updated = await followups_collection.find_one({"_id": oid})
    client = await clients_collection.find_one({"_id": ObjectId(updated["client_id"])})
    updated["client_name"] = client["business_name"] if client else "Unknown"
    return serialize_id(updated)
