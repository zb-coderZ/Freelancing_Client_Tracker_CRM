from typing import Any, Dict, Optional

from pydantic import BaseModel


class GoogleSheetsLeadIn(BaseModel):
    """
    Flexible payload from the Google Apps Script webhook.
    Known keys are mapped to client fields; anything else is
    folded into the notes field so no data is silently dropped.
    """

    business_name: Optional[str] = None
    name: Optional[str] = None  # fallback if form uses "Name" instead of business name
    contact_person: Optional[str] = None
    phone_number: Optional[str] = None
    phone: Optional[str] = None
    whatsapp_number: Optional[str] = None
    email: Optional[str] = None
    business_category: Optional[str] = None
    category: Optional[str] = None
    city: Optional[str] = None
    website: Optional[str] = None
    notes: Optional[str] = None
    extra: Optional[Dict[str, Any]] = None


class ApiKeyOut(BaseModel):
    api_key: str
