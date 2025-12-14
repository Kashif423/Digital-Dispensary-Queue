from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from . import database, models, schemas, crud
from .deps import get_db

models.Base.metadata.drop_all(bind=database.engine)
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Digital Queue Management System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Public / User endpoints ---

@app.post("/tokens", response_model=schemas.TokenCreateResponse)
def take_token(token_data: schemas.TokenCreate, db: Session = Depends(get_db)):
    """Patient takes a new token with name and CNIC"""
    return crud.create_token(db, token_data.patient_name, token_data.cnic)

@app.get("/tokens/{token_id}", response_model=schemas.TokenBase)
def get_token(token_id: int, db: Session = Depends(get_db)):
    token = crud.get_token(db, token_id)
    if not token:
        raise HTTPException(status_code=404, detail="Token not found")
    return token

@app.get("/tokens/patient/{patient_name}/{cnic}", response_model=schemas.TokenBase)
def get_patient_token(patient_name: str, cnic: str, db: Session = Depends(get_db)):
    """Get latest token for a specific patient by name and CNIC"""
    token = crud.get_token_by_name_cnic(db, patient_name, cnic)
    if not token:
        raise HTTPException(status_code=404, detail="No token found for this patient")
    return token

@app.get("/queue/status", response_model=schemas.QueueStatus)
def queue_status(
    patient_name: str = None,
    cnic: str = None,
    db: Session = Depends(get_db)
):
    """Get overall queue status, optionally with patient-specific position"""
    return crud.get_queue_status(db, patient_name, cnic)

# --- Staff/Admin endpoints ---

@app.post("/counters", response_model=schemas.CounterBase)
def create_counter(counter: schemas.CounterCreate, db: Session = Depends(get_db)):
    return crud.create_counter(db, name=counter.name)

@app.get("/counters", response_model=list[schemas.CounterBase])
def list_counters(db: Session = Depends(get_db)):
    return crud.list_counters(db)

@app.get("/staff/waiting-tokens", response_model=list[schemas.TokenBase])
def get_waiting_tokens(db: Session = Depends(get_db)):
    """Get all waiting tokens for staff to see the queue"""
    return crud.get_all_waiting_tokens(db)

@app.post("/staff/call-next")
def staff_call_next(counter_id: int, db: Session = Depends(get_db)):
    token = crud.call_next_token(db, counter_id=counter_id)
    if not token:
        raise HTTPException(status_code=404, detail="No waiting token")
    return {
        "message": "Token called",
        "token_id": token.id,
        "number": token.number,
        "patient_name": token.patient_name
    }

@app.post("/staff/serve/{token_id}")
def staff_serve(token_id: int, db: Session = Depends(get_db)):
    token = crud.mark_token_served(db, token_id)
    if not token:
        raise HTTPException(status_code=404, detail="Token not found")
    return {"message": "Token served", "token_id": token.id}

@app.post("/staff/skip/{token_id}")
def staff_skip(token_id: int, db: Session = Depends(get_db)):
    token = crud.skip_token(db, token_id)
    if not token:
        raise HTTPException(status_code=404, detail="Token not found")
    return {"message": "Token skipped", "token_id": token.id}

@app.post("/staff/reset")
def staff_reset(db: Session = Depends(get_db)):
    crud.reset_queue(db)
    return {"message": "Queue reset"}
