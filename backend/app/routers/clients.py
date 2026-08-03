from typing import List, Optional

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Query

from app.database import clients_collection, notes_collection
from app.dependencies import get_current_user
from app.schemas.client import ClientCreate, ClientUpdate, NoteCreate
from app.utils.helpers import log_activity, now_iso, serialize_id

router = APIRouter(prefix="/api/clients", tags=["Clients"])


def to_object_id(id_str: str) -> ObjectId:
    try:
        return ObjectId(id_str)
    except InvalidId:
        raise HTTPException(status_code=400, detail="Invalid client id")


@router.get("", response_model=dict)
async def list_clients(
    search: Optional[str] = None,
    status: Optional[str] = None,
    category: Optional[str] = None,
    city: Optional[str] = None,
    sort_by: str = Query("created_at", pattern="^(created_at|business_name|updated_at|status)$"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
):
    query = {"owner_id": current_user["id"]}
    if status:
        query["status"] = status
    if category:
        query["business_category"] = category
    if city:
        query["city"] = city
    if search:
        query["$or"] = [
            {"business_name": {"$regex": search, "$options": "i"}},
            {"contact_person": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
        ]

    total = await clients_collection.count_documents(query)
    direction = -1 if sort_order == "desc" else 1
    cursor = clients_collection.find(query).sort(sort_by, direction).skip((page - 1) * limit).limit(limit)
    results = []
    async for doc in cursor:
        results.append(serialize_id(doc))

    return {"items": results, "total": total, "page": page, "limit": limit}


@router.get("/{client_id}", response_model=dict)
async def get_client(client_id: str, current_user: dict = Depends(get_current_user)):
    doc = await clients_collection.find_one({"_id": to_object_id(client_id), "owner_id": current_user["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Client not found")
    return serialize_id(doc)


@router.post("", response_model=dict, status_code=201)
async def create_client(payload: ClientCreate, current_user: dict = Depends(get_current_user)):
    duplicate = await clients_collection.find_one(
        {
            "owner_id": current_user["id"],
            "business_name": {"$regex": f"^{payload.business_name}$", "$options": "i"},
        }
    )
    if duplicate:
        raise HTTPException(status_code=400, detail="A client with this business name already exists")

    now = now_iso()
    doc = payload.model_dump()
    doc["status"] = payload.status.value
    doc["owner_id"] = current_user["id"]
    doc["created_at"] = now
    doc["updated_at"] = now

    result = await clients_collection.insert_one(doc)
    doc["_id"] = result.inserted_id

    await log_activity(
        current_user["id"],
        "Client Created",
        f"Added new client '{payload.business_name}'",
        str(result.inserted_id),
        payload.business_name,
    )
    return serialize_id(doc)


@router.put("/{client_id}", response_model=dict)
async def update_client(client_id: str, payload: ClientUpdate, current_user: dict = Depends(get_current_user)):
    oid = to_object_id(client_id)
    existing = await clients_collection.find_one({"_id": oid, "owner_id": current_user["id"]})
    if not existing:
        raise HTTPException(status_code=404, detail="Client not found")

    update_data = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    status_changed = "status" in update_data and update_data["status"] != existing.get("status")
    if "status" in update_data:
        update_data["status"] = update_data["status"].value if hasattr(update_data["status"], "value") else update_data["status"]

    update_data["updated_at"] = now_iso()

    await clients_collection.update_one({"_id": oid}, {"$set": update_data})

    if status_changed:
        await log_activity(
            current_user["id"],
            "Status Changed",
            f"Status changed from '{existing.get('status')}' to '{update_data['status']}' for '{existing['business_name']}'",
            client_id,
            existing["business_name"],
        )
    else:
        await log_activity(
            current_user["id"],
            "Client Updated",
            f"Updated details for '{existing['business_name']}'",
            client_id,
            existing["business_name"],
        )

    updated = await clients_collection.find_one({"_id": oid})
    return serialize_id(updated)


@router.delete("/{client_id}", status_code=204)
async def delete_client(client_id: str, current_user: dict = Depends(get_current_user)):
    oid = to_object_id(client_id)
    existing = await clients_collection.find_one({"_id": oid, "owner_id": current_user["id"]})
    if not existing:
        raise HTTPException(status_code=404, detail="Client not found")

    await clients_collection.delete_one({"_id": oid})
    await notes_collection.delete_many({"client_id": client_id})
    await log_activity(
        current_user["id"],
        "Client Deleted",
        f"Deleted client '{existing['business_name']}'",
    )
    return None


# ---- Notes ----


@router.get("/{client_id}/notes", response_model=List[dict])
async def list_notes(client_id: str, current_user: dict = Depends(get_current_user)):
    client = await clients_collection.find_one({"_id": to_object_id(client_id), "owner_id": current_user["id"]})
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    notes = []
    cursor = notes_collection.find({"client_id": client_id}).sort("_id", -1)
    async for doc in cursor:
        notes.append(serialize_id(doc))
    return notes


@router.post("/{client_id}/notes", response_model=dict, status_code=201)
async def add_note(client_id: str, payload: NoteCreate, current_user: dict = Depends(get_current_user)):
    client = await clients_collection.find_one({"_id": to_object_id(client_id), "owner_id": current_user["id"]})
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    now = now_iso()
    doc = {
        "client_id": client_id,
        "owner_id": current_user["id"],
        "message": payload.message,
        "date": now.split("T")[0],
        "time": now.split("T")[1][:8],
    }
    result = await notes_collection.insert_one(doc)
    doc["_id"] = result.inserted_id

    await log_activity(
        current_user["id"],
        "Notes Added",
        f"Added a note to '{client['business_name']}'",
        client_id,
        client["business_name"],
    )
    return serialize_id(doc)
