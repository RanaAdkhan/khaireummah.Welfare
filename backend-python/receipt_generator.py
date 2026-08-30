"""
PDF and Digital Receipt / Report Generator for Khair Ummah Welfare Society
"""

import io
from datetime import datetime

def generate_donation_receipt_data(donor_name: str, amount: float, fund_type: str, receipt_id: str, phone: str) -> dict:
    """
    Constructs formatted receipt details ready for display and digital download.
    """
    issued_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    return {
        "organization": "خیراُمہ ویلفیئر سوسائٹی (Khair Ummah Welfare Society)",
        "registration": "Reg: NGO-KWS/PAK-2024",
        "receiptNo": receipt_id,
        "date": issued_at,
        "donorName": donor_name,
        "contact": phone,
        "fundType": fund_type,
        "amountPKR": f"{amount:,.2f} PKR",
        "status": "Verified & Deposited to Welfare Account",
        "verificationCode": f"VERIFY-{receipt_id}-{int(amount)%999}",
        "message": "اللہ تعالیٰ آپ کے اس صدقہ و عطیہ کو قبول فرمائے اور آپ کے رزق میں برکت عطا فرمائے۔ آمین!"
    }
