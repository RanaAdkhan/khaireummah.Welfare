# 🌟 خیراُمہ ویلفیئر سوسائٹی (Khair Ummah Welfare Society)
### انٹرپرائز لیول ملٹی ٹیکنالوجی پورٹل (Node.js + Python + Java + Modern Urdu Web UI)

یہ ایک مکمل **انٹرپرائز لیول (High-Level Enterprise)** فلاحی پورٹل ہے جس میں جدید ترین ٹیکنالوجیز کا امتزاج استعمال کیا گیا ہے۔

---

## 🏛️ سسٹم آرکیٹیکچر (Architecture Overview)

```
                       🌐 Urdu Web Portal (index.html)
                                     │
                 ┌───────────────────┴───────────────────┐
                 ▼                                       ▼
    🚀 Node.js API Gateway (5000)            🗄️ Hybrid Local Storage
                 │
    ┌────────────┴────────────┐
    ▼                         ▼
🐍 Python AI Service (8000)  ☕ Java Enterprise Ledger (8080)
   - Urdu NLP Auto Triage       - SHA-256 Chained Zakat Ledger
   - PDF Receipt Engine         - Anti-Fraud Financial Audit
   - Urgency Classifier         - High-Security Transactions
```

---

## 📂 پراجیکٹ کا ڈھانچہ (Project Structure)

- **`index.html`** — پریمیم اردو نستعلیق فرنٹ اینڈ، لائیو ٹریکنگ، عطیات، ایڈمن پینل اور رسید پرنٹنگ سسٹم۔
- **`backend-node/`** — Node.js & Express API Gateway مع WebSockets اور ریئل ٹائم راؤٹنگ۔
- **`backend-python/`** — Python FastAPI مائیکرو سروس برائے Urdu NLP، AI Triage اور اینالیٹکس۔
- **`backend-java/`** — Java 17 Spring Boot سروس برائے Cryptographic Double-entry زکوٰۃ و صدقات لیجر۔
- **`docker-compose.yml`** — تمام سروسز کو ایک کلک سے کنٹینرائز کر کے چلانے کے لیے۔

---

## 🚀 چلانے کا طریقہ (How to Run)

### آپشن 1: Docker کے ذریعے (سب سے آسان):
```bash
docker-compose up --build
```

### آپشن 2: الگ الگ سروسز چلانا:

#### 1. 🚀 Node.js Gateway:
```bash
cd backend-node
npm install
npm start
# Server چل جائے گا: http://localhost:5000
```

#### 2. 🐍 Python AI & Urdu NLP سروس:
```bash
cd backend-python
pip install -r requirements.txt
python main.py
# API چل جائے گی: http://localhost:8000
# Docs: http://localhost:8000/docs
```

#### 3. ☕ Java Spring Boot لیجر:
```bash
cd backend-java
mvn clean spring-boot:run
# API چل جائے گی: http://localhost:8080
```

#### 4. 🌐 فرنٹ اینڈ:
`index.html` فائل کو کسی بھی براؤزر میں کھولیں۔ یہ آن لائن اور آف لائن دونوں موڈز میں بیک اینڈ کے ساتھ یا خودکار فال بیک کے ساتھ بغیر کسی رکاوٹ کے چلتی ہے۔

---

## 🔑 ایڈمن پینل لاگ ان:
- **پاس ورڈ:** `admin123`
- **فیچرز:** درخواستوں کی منظوری و تکمیل، Excel/CSV ایکسپورٹ، عطیات کے ریکارڈز، رضاکاروں کی فہرست۔
