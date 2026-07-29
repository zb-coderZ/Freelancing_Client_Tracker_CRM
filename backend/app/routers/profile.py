import secrets

from fastapi import APIRouter, Depends
from bson import ObjectId

from app.database import users_collection
from app.dependencies import get_current_user
from app.schemas.user import UserOut, UserUpdate
from app.schemas.integration import ApiKeyOut

router = APIRouter(prefix="/api/profile", tags=["Profile"])


@router.get("", response_model=UserOut)
async def get_profile(current_user: dict = Depends(get_current_user)):
    return UserOut(
        id=current_user["id"],
        full_name=current_user["full_name"],
        business_name=current_user.get("business_name"),
        email=current_user["email"],
    )


@router.put("", response_model=UserOut)
async def update_profile(payload: UserUpdate, current_user: dict = Depends(get_current_user)):
    update_data = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    if update_data:
        await users_collection.update_one({"_id": ObjectId(current_user["id"])}, {"$set": update_data})

    updated = await users_collection.find_one({"_id": ObjectId(current_user["id"])})
    return UserOut(
        id=str(updated["_id"]),
        full_name=updated["full_name"],
        business_name=updated.get("business_name"),
        email=updated["email"],
    )


@router.get("/api-key", response_model=ApiKeyOut)
async def get_api_key(current_user: dict = Depends(get_current_user)):
    api_key = current_user.get("api_key")
    if not api_key:
        api_key = secrets.token_hex(24)
        await users_collection.update_one(
            {"_id": ObjectId(current_user["id"])}, {"$set": {"api_key": api_key}}
        )
    return ApiKeyOut(api_key=api_key)


@router.post("/api-key/regenerate", response_model=ApiKeyOut)
async def regenerate_api_key(current_user: dict = Depends(get_current_user)):
    api_key = secrets.token_hex(24)
    await users_collection.update_one(
        {"_id": ObjectId(current_user["id"])}, {"$set": {"api_key": api_key}}
    )
    return ApiKeyOut(api_key=api_key)
