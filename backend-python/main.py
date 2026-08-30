"""
FastAPI Microservice for AI, Urdu NLP, and Analytics
Khair Ummah Welfare Society
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from ai_classifier import analyze_urdu_request
from receipt_generator import generate_donation_receipt_data

app = FastAPI(
    title="Khair Ummah Python AI & Analytics Service",
    description="Urdu NLP, Donation Receipts, and Predictive Triage Engine",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TriageRequest(BaseModel):
    text: str
    serviceType: Optional[str] = ""

class ReceiptRequest(BaseModel):
    donorName: str
    amount: float
    fundType: str
    receiptId: str
    phone: str

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Python AI & Analytics Microservice",
        "port": 8000,
        "features": ["Urdu NLP Triage", "Smart Urgency Scoring", "Digital Receipt Engine"]
    }

@app.post("/api/ai/triage")
def triage_help_request(payload: TriageRequest):
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
    
    analysis = analyze_urdu_request(payload.text, payload.serviceType)
    return {
        "success": True,
        "assessment": analysis
    }

@app.post("/api/receipt/generate")
def create_digital_receipt(payload: ReceiptRequest):
    receipt = generate_donation_receipt_data(
        payload.donorName,
        payload.amount,
        payload.fundType,
        payload.receiptId,
        payload.phone
    )
    return {
        "success": True,
        "receipt": receipt
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
