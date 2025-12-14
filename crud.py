from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime
from . import models, schemas

def get_next_token_number(db: Session) -> int:
    max_number = db.query(func.max(models.Token.number)).scalar()
    return (max_number or 0) + 1

def create_token(db: Session, patient_name: str, cnic: str) -> schemas.TokenCreateResponse:
    num = get_next_token_number(db)
    token = models.Token(
        number=num,
        patient_name=patient_name,
        cnic=cnic
    )
    db.add(token)
    db.commit()
    db.refresh(token)
    return schemas.TokenCreateResponse(
        token_id=token.id,
        token_number=token.number,
        patient_name=token.patient_name,
        cnic=token.cnic
    )

def get_token(db: Session, token_id: int):
    return db.query(models.Token).filter(models.Token.id == token_id).first()

def get_token_by_name_cnic(db: Session, patient_name: str, cnic: str):
    """Get the latest token for a specific patient by name and CNIC"""
    return (
        db.query(models.Token)
        .filter(
            models.Token.patient_name == patient_name,
            models.Token.cnic == cnic
        )
        .order_by(models.Token.created_at.desc())
        .first()
    )

def get_queue_status(db: Session, patient_name: str = None, cnic: str = None) -> schemas.QueueStatus:
    # Get current serving token
    current = (
        db.query(models.Token)
        .filter(models.Token.status.in_([models.TokenStatus.CALLED, models.TokenStatus.SERVED]))
        .order_by(models.Token.served_at.desc(), models.Token.created_at.desc())
        .first()
    )
    
    waiting_count = db.query(models.Token).filter(
        models.Token.status == models.TokenStatus.WAITING
    ).count()
    
    your_position = None
    if patient_name and cnic:
        # Find patient's token
        patient_token = get_token_by_name_cnic(db, patient_name, cnic)
        if patient_token and patient_token.status == models.TokenStatus.WAITING:
            # Count how many waiting tokens are before this one
            your_position = db.query(models.Token).filter(
                models.Token.status == models.TokenStatus.WAITING,
                models.Token.number < patient_token.number
            ).count() + 1
    
    return schemas.QueueStatus(
        current_number=current.number if current else None,
        current_patient=current.patient_name if current else None,
        waiting_count=waiting_count,
        your_position=your_position
    )

def get_next_waiting_token(db: Session):
    return (
        db.query(models.Token)
        .filter(models.Token.status == models.TokenStatus.WAITING)
        .order_by(models.Token.number.asc())
        .first()
    )

def call_next_token(db: Session, counter_id: int):
    token = get_next_waiting_token(db)
    if not token:
        return None
    token.status = models.TokenStatus.CALLED
    token.counter_id = counter_id
    db.commit()
    db.refresh(token)
    return token

def mark_token_served(db: Session, token_id: int):
    token = get_token(db, token_id)
    if not token:
        return None
    token.status = models.TokenStatus.SERVED
    token.served_at = datetime.utcnow()
    db.commit()
    db.refresh(token)
    return token

def skip_token(db: Session, token_id: int):
    token = get_token(db, token_id)
    if not token:
        return None
    token.status = models.TokenStatus.SKIPPED
    db.commit()
    db.refresh(token)
    return token

def reset_queue(db: Session):
    db.query(models.Token).delete()
    db.commit()

def create_counter(db: Session, name: str):
    counter = models.Counter(name=name)
    db.add(counter)
    db.commit()
    db.refresh(counter)
    return counter

def list_counters(db: Session):
    return db.query(models.Counter).all()

def get_all_waiting_tokens(db: Session):
    """Get all waiting tokens for staff panel"""
    return (
        db.query(models.Token)
        .filter(models.Token.status == models.TokenStatus.WAITING)
        .order_by(models.Token.number.asc())
        .all()
    )
