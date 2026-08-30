"""
AI Classifier and Urdu NLP Service for Khair Ummah Welfare Society
Analyzes Urdu request descriptions, detects urgency keywords, and classifies needs.
"""

import re

# High urgency Urdu keywords
EMERGENCY_KEYWORDS = [
    "فوری", "شدید", "ہنگامی", "ایمرجنسی", "خون", "جان", "ہسپتال",
    "آپریشن", "ادویات نہیں", "فاقہ", "بھوک", "بہت مجبور", "لاچار",
    "فوتگی", "حادثہ", "کینسر", "وینٹیلیٹر", "آکسیجن", "ایمبولینس"
]

CATEGORY_KEYWORDS = {
    "راشن": ["راشن", "کھانا", "آٹا", "گھی", "چینی", "دال", "فاقہ", "کھانے پینے", "راشن پیکج"],
    "صحت / علاج": ["علاج", "دوائی", "ہسپتال", "ڈاکٹر", "آپریشن", "ٹیسٹ", "میڈیکل", "بیمار", "دوا"],
    "تعلیم": ["فیس", "اسکول", "کالج", "کتابیں", "یونیورسٹی", "یونیفارم", "تعلیم", "طالب علم"],
    "صاف پانی": ["پانی", "نلکا", "فلٹر", "بورنگ", "پینے کا پانی", "کنواں", "واٹر پمپ"],
    "ایمبولینس": ["ایمبولینس", "منتقلی", "مریض", "ایمرجنسی گاڑی", "ریسکیو"],
    "غسل و کفن": ["جنازہ", "کفن", "میت", "قبر", "تدفین", "میت گاڑی"]
}

def analyze_urdu_request(text: str, declared_category: str = "") -> dict:
    """
    Evaluates urgency score, verifies matching category, and generates confidence metrics.
    """
    cleaned_text = re.sub(r'[^\w\s\u0600-\u06FF]', ' ', text.lower())
    words = set(cleaned_text.split())

    emergency_score = 0
    matched_emergency_words = []
    for kw in EMERGENCY_KEYWORDS:
        if kw in cleaned_text:
            emergency_score += 1
            matched_emergency_words.append(kw)

    # Category validation
    category_scores = {}
    for cat, kws in CATEGORY_KEYWORDS.items():
        score = sum(1 for kw in kws if kw in cleaned_text)
        if score > 0:
            category_scores[cat] = score

    suggested_category = declared_category
    if category_scores:
        suggested_category = max(category_scores, key=category_scores.get)

    is_emergency = emergency_score >= 1 or declared_category == "ایمبولینس"
    urgency_level = "فوری (High Priority)" if is_emergency else "عام (Standard)"

    return {
        "urgency": urgency_level,
        "isEmergency": is_emergency,
        "emergencyScore": emergency_score,
        "detectedEmergencyKeywords": matched_emergency_words,
        "suggestedCategory": suggested_category,
        "sentiment": "Critical Need" if is_emergency else "Standard Assistance",
        "confidence": min(1.0, 0.65 + (0.1 * emergency_score))
    }
