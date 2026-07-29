from fastapi import APIRouter, Depends, Query

from app.database import activities_collection
from app.dependencies import get_current_user
from app.utils.helpers import serialize_id

router = APIRouter(prefix="/api/activities", tags=["Activities"])


@router.get("", response_model=list)
async def list_activities(limit: int = Query(50, ge=1, le=200), current_user: dict = Depends(get_current_user)):
    results = []
    cursor = activities_collection.find({"owner_id": current_user["id"]}).sort("created_at", -1).limit(limit)
    async for doc in cursor:
        results.append(serialize_id(doc))
    return results
