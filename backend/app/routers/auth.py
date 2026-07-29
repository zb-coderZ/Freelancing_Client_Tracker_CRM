import secrets

from fastapi import APIRouter, HTTPException, status
from pymongo.errors import DuplicateKeyError

from app.database import users_collection
from app.schemas.user import UserRegister, UserLogin, TokenResponse, UserOut
from app.utils.security import hash_password, verify_password, create_access_token
from app.utils.helpers import now_iso

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegister):
    existing = await users_collection.find_one({"email": payload.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists")

    user_doc = {
        "full_name": payload.full_name,
        "business_name": payload.business_name,
        "email": payload.email.lower(),
        "password_hash": hash_password(payload.password),
        "api_key": secrets.token_hex(24),
        "created_at": now_iso(),
    }

    try:
        result = await users_collection.insert_one(user_doc)
    except DuplicateKeyError:
        raise HTTPException(status_code=400, detail="An account with this email already exists")

    user_id = str(result.inserted_id)
    token = create_access_token({"sub": user_id})

    user_out = UserOut(
        id=user_id,
        full_name=payload.full_name,
        business_name=payload.business_name,
        email=payload.email.lower(),
    )
    return TokenResponse(access_token=token, user=user_out)


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin):
    user = await users_collection.find_one({"email": payload.email.lower()})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user_id = str(user["_id"])
    token = create_access_token({"sub": user_id})

    user_out = UserOut(
        id=user_id,
        full_name=user["full_name"],
        business_name=user.get("business_name"),
        email=user["email"],
    )
    return TokenResponse(access_token=token, user=user_out)
