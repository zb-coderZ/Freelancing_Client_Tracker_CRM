from pydantic import BaseModel
from typing import Optional


class ActivityOut(BaseModel):
    id: str
    owner_id: str
    client_id: Optional[str] = None
    client_name: Optional[str] = None
    action: str
    description: str
    created_at: str
