from sqlalchemy import Column, Integer, String, Enum, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import enum
from .database import Base

class TokenStatus(str, enum.Enum):
    WAITING = "WAITING"
    CALLED = "CALLED"
    SERVED = "SERVED"
    SKIPPED = "SKIPPED"

class Counter(Base):
    __tablename__ = "counters"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, index=True)

    tokens = relationship("Token", back_populates="counter")

class Token(Base):
    __tablename__ = "tokens"

    id = Column(Integer, primary_key=True, index=True)
    number = Column(Integer, index=True)
    patient_name = Column(String(100), nullable=False, index=True)  # NEW
    cnic = Column(String(15), nullable=False, index=True)  # NEW
    status = Column(Enum(TokenStatus), default=TokenStatus.WAITING, index=True)
    counter_id = Column(Integer, ForeignKey("counters.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    served_at = Column(DateTime(timezone=True), nullable=True)

    counter = relationship("Counter", back_populates="tokens")
