from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from .models import TokenStatus

class TokenBase(BaseModel):
    id: int
    number: int
    patient_name: str  # NEW
    cnic: str  # NEW
    status: TokenStatus
    counter_id: Optional[int]
    created_at: datetime
    served_at: Optional[datetime]

    class Config:
        orm_mode = True

class TokenCreate(BaseModel):  # NEW
    patient_name: str
    cnic: str

class TokenCreateResponse(BaseModel):
    token_id: int
    token_number: int
    patient_name: str
    cnic: str

class QueueStatus(BaseModel):
    current_number: Optional[int]
    current_patient: Optional[str]  # NEW
    waiting_count: int
    your_position: Optional[int]  # NEW - for specific patient

class CounterBase(BaseModel):
    id: int
    name: str

    class Config:
        orm_mode = True

class CounterCreate(BaseModel):
    name: str
