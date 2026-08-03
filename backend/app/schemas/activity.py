from typing import Optional

from pydantic import BaseModel


class ActivityOut(BaseModel):
    id: str
    owner_id: str
    client_id: Optional[str] = None
    client_name: Optional[str] = None
    action: str
    description: str
    created_at: str
