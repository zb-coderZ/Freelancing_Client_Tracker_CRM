import re
from enum import Enum
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, field_validator

PHONE_REGEX = re.compile(r"^[0-9+\-\s()]{7,20}$")


class ClientStatus(str, Enum):
    new_lead = "New Lead"
    contacted = "Contacted"
    follow_up = "Follow Up"
    meeting_scheduled = "Meeting Scheduled"
    proposal_sent = "Proposal Sent"
    converted = "Converted"
    rejected = "Rejected"


class ClientBase(BaseModel):
    business_name: str = Field(..., min_length=1, max_length=150)
    contact_person: Optional[str] = None
    phone_number: Optional[str] = None
    whatsapp_number: Optional[str] = None
    email: Optional[EmailStr] = None
    business_category: Optional[str] = None
    city: Optional[str] = None
    website: Optional[str] = None
    notes: Optional[str] = None
    status: ClientStatus = ClientStatus.new_lead

    @field_validator("phone_number", "whatsapp_number")
    @classmethod
    def validate_phone(cls, v):
        if v and not PHONE_REGEX.match(v):
            raise ValueError("Invalid phone number format")
        return v


class ClientCreate(ClientBase):
    pass


class ClientUpdate(BaseModel):
    business_name: Optional[str] = None
    contact_person: Optional[str] = None
    phone_number: Optional[str] = None
    whatsapp_number: Optional[str] = None
    email: Optional[EmailStr] = None
    business_category: Optional[str] = None
    city: Optional[str] = None
    website: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[ClientStatus] = None


class ClientOut(ClientBase):
    id: str
    owner_id: str
    created_at: str
    updated_at: str


class NoteCreate(BaseModel):
    message: str = Field(..., min_length=1)


class NoteOut(BaseModel):
    id: str
    client_id: str
    message: str
    date: str
    time: str
