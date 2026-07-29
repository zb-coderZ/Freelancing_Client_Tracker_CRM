from pydantic import BaseModel, Field
from typing import Optional


class FollowUpCreate(BaseModel):
    client_id: str
    follow_up_date: str  # ISO date string
    reminder_note: Optional[str] = None


class FollowUpUpdate(BaseModel):
    follow_up_date: Optional[str] = None
    reminder_note: Optional[str] = None
    completed: Optional[bool] = None


class FollowUpOut(BaseModel):
    id: str
    owner_id: str
    client_id: str
    client_name: Optional[str] = None
    follow_up_date: str
    reminder_note: Optional[str] = None
    completed: bool
    created_at: str
