from typing import Optional

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import Depends, Header, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.database import users_collection
from app.utils.security import decode_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

CREDENTIALS_EXCEPTION = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Could not validate credentials",
    headers={"WWW-Authenticate": "Bearer"},
)


async def get_current_user(token: str = Depends(oauth2_scheme)) -> dict:
    payload = decode_access_token(token)
    if payload is None:
        raise CREDENTIALS_EXCEPTION

    user_id = payload.get("sub")
    if user_id is None:
        raise CREDENTIALS_EXCEPTION

    try:
        oid = ObjectId(user_id)
    except InvalidId:
        raise CREDENTIALS_EXCEPTION

    user = await users_collection.find_one({"_id": oid})
    if user is None:
        raise CREDENTIALS_EXCEPTION

    user["id"] = str(user["_id"])
    return user


async def get_user_by_api_key(x_api_key: Optional[str] = Header(default=None)) -> dict:
    if not x_api_key:
        raise HTTPException(status_code=401, detail="Missing X-API-Key header")

    user = await users_collection.find_one({"api_key": x_api_key})
    if user is None:
        raise HTTPException(status_code=401, detail="Invalid API key")

    user["id"] = str(user["_id"])
    return user
