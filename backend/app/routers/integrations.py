from fastapi import APIRouter, Depends, HTTPException

from app.database import clients_collection
from app.dependencies import get_user_by_api_key
from app.schemas.integration import GoogleSheetsLeadIn
from app.utils.helpers import log_activity, now_iso, serialize_id

router = APIRouter(prefix="/api/integrations", tags=["Integrations"])


@router.post("/leads", response_model=dict, status_code=201)
async def receive_lead(payload: GoogleSheetsLeadIn, current_user: dict = Depends(get_user_by_api_key)):
    """
    Webhook target for the Google Apps Script trigger. Called automatically
    whenever a new response is submitted to the linked Google Form.
    """
    business_name = (payload.business_name or payload.name or "").strip()
    if not business_name:
        raise HTTPException(status_code=422, detail="business_name (or name) is required")

    phone = payload.phone_number or payload.phone
    category = payload.business_category or payload.category

    # Skip creating a duplicate if a client with this business name already exists
    existing = await clients_collection.find_one(
        {
            "owner_id": current_user["id"],
            "business_name": {"$regex": f"^{business_name}$", "$options": "i"},
        }
    )
    if existing:
        return {"status": "skipped", "reason": "duplicate", "client_id": str(existing["_id"])}

    notes_parts = []
    if payload.notes:
        notes_parts.append(payload.notes)
    if payload.extra:
        for k, v in payload.extra.items():
            if v:
                notes_parts.append(f"{k}: {v}")
    notes = " | ".join(notes_parts) if notes_parts else None

    now = now_iso()
    doc = {
        "business_name": business_name,
        "contact_person": payload.contact_person,
        "phone_number": phone,
        "whatsapp_number": payload.whatsapp_number or phone,
        "email": payload.email,
        "business_category": category,
        "city": payload.city,
        "website": payload.website,
        "notes": notes,
        "status": "New Lead",
        "owner_id": current_user["id"],
        "created_at": now,
        "updated_at": now,
        "source": "google_sheets_form",
    }

    result = await clients_collection.insert_one(doc)
    doc["_id"] = result.inserted_id

    await log_activity(
        current_user["id"],
        "Client Created",
        f"New lead '{business_name}' captured automatically from Google Form",
        str(result.inserted_id),
        business_name,
    )

    return {"status": "created", "client": serialize_id(doc)}
