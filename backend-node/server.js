/**
 * Khair Ummah Welfare Society (خیراُمہ ویلفیئر سوسائٹی)
 * Node.js API Gateway & Real-Time Notification Server
 */

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 5000;
const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';
const JAVA_SERVICE_URL = process.env.JAVA_SERVICE_URL || 'http://localhost:8080';

// Storage file paths
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Initialize database
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      requests: [],
      donations: [],
      volunteers: [],
      auditLog: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf8');
    return initialData;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) {
    return { requests: [], donations: [], volunteers: [], auditLog: [] };
  }
}

function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..'))); // Serve root frontend if needed

// Broadcast helper for WebSockets
function broadcast(eventType, payload) {
  const message = JSON.stringify({ type: eventType, data: payload, timestamp: new Date().toISOString() });
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// --- Health and Microservices Status Check ---
app.get('/api/health', async (req, res) => {
  let pyStatus = 'offline';
  let javaStatus = 'offline';

  try {
    const pyRes = await axios.get(`${PYTHON_SERVICE_URL}/health`, { timeout: 1000 });
    if (pyRes.status === 200) pyStatus = 'online';
  } catch (err) {}

  try {
    const javaRes = await axios.get(`${JAVA_SERVICE_URL}/api/ledger/health`, { timeout: 1000 });
    if (javaRes.status === 200) javaStatus = 'online';
  } catch (err) {}

  res.json({
    gateway: 'online',
    timestamp: new Date().toISOString(),
    services: {
      nodeGateway: 'online (Port 5000)',
      pythonAI: pyStatus,
      javaLedger: javaStatus
    }
  });
});

// --- Help Requests API ---
app.get('/api/requests', (req, res) => {
  const db = loadDB();
  res.json({ success: true, count: db.requests.length, data: db.requests });
});

app.post('/api/requests', async (req, res) => {
  const { name, phone, email, city, address, type, priority, problem } = req.body;
  if (!name || !phone || !city || !type || !problem) {
    return res.status(400).json({ success: false, message: 'تمام لازمی خانے پر کرنا ضروری ہیں۔' });
  }

  const db = loadDB();
  const requestId = 'KWS-' + Math.floor(100000 + Math.random() * 900000);

  // Optional AI analysis via Python service
  let aiAssessment = { urgency: priority || 'عام', category: type, confidence: 1.0 };
  try {
    const aiRes = await axios.post(`${PYTHON_SERVICE_URL}/api/ai/triage`, {
      text: problem,
      serviceType: type
    }, { timeout: 2000 });
    if (aiRes.data && aiRes.data.success) {
      aiAssessment = aiRes.data.assessment;
    }
  } catch (err) {
    console.log('[Node Gateway] Python AI service fallback used.');
  }

  const newRequest = {
    id: requestId,
    name,
    phone,
    email: email || '',
    city,
    address,
    type,
    priority: aiAssessment.urgency || priority || 'عام',
    aiAnalysis: aiAssessment,
    problem,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  db.requests.unshift(newRequest);
  db.auditLog.unshift({ action: 'CREATE_REQUEST', id: requestId, timestamp: new Date().toISOString() });
  saveDB(db);

  // Real-time broadcast
  broadcast('NEW_REQUEST', newRequest);

  res.status(201).json({
    success: true,
    message: 'درخواست کامیابی سے جمع ہو گئی ہے!',
    requestId: requestId,
    data: newRequest
  });
});

app.get('/api/requests/:id', (req, res) => {
  const db = loadDB();
  const item = db.requests.find(r => r.id === req.params.id.toUpperCase());
  if (!item) {
    return res.status(404).json({ success: false, message: 'یہ Request ID موجود نہیں ہے۔' });
  }
  res.json({ success: true, data: item });
});

app.patch('/api/requests/:id/status', (req, res) => {
  const { status, remarks } = req.body;
  const db = loadDB();
  const itemIndex = db.requests.findIndex(r => r.id === req.params.id.toUpperCase());
  if (itemIndex === -1) {
    return res.status(404).json({ success: false, message: 'Request not found' });
  }

  db.requests[itemIndex].status = status || db.requests[itemIndex].status;
  if (remarks) db.requests[itemIndex].remarks = remarks;
  db.requests[itemIndex].updatedAt = new Date().toISOString();

  saveDB(db);
  broadcast('REQUEST_STATUS_UPDATED', db.requests[itemIndex]);

  res.json({ success: true, message: 'اسٹیٹس کامیابی سے تبدیل ہو گیا', data: db.requests[itemIndex] });
});

// --- Donations API & Java Enterprise Ledger Forwarding ---
app.get('/api/donations', (req, res) => {
  const db = loadDB();
  res.json({ success: true, count: db.donations.length, data: db.donations });
});

app.post('/api/donations', async (req, res) => {
  const { type, name, amount, phone, paymentMethod } = req.body;
  if (!name || !amount || !phone) {
    return res.status(400).json({ success: false, message: 'براہ کرم تمام معلومات درست فراہم کریں۔' });
  }

  const db = loadDB();
  const donationId = 'DON-' + Date.now().toString().slice(-6);

  const donation = {
    id: donationId,
    type: type || 'صدقہ',
    name,
    amount: Number(amount),
    phone,
    paymentMethod: paymentMethod || 'Cash / Transfer',
    status: 'Verified',
    date: new Date().toISOString()
  };

  // Sync with Java Spring Boot Enterprise Ledger
  try {
    await axios.post(`${JAVA_SERVICE_URL}/api/ledger/record`, {
      transactionId: donationId,
      fundType: donation.type,
      donorName: donation.name,
      amount: donation.amount,
      donorContact: donation.phone
    }, { timeout: 2000 });
  } catch (err) {
    console.log('[Node Gateway] Java Ledger service offline; logged locally.');
  }

  db.donations.unshift(donation);
  db.auditLog.unshift({ action: 'DONATION_RECORDED', id: donationId, amount: donation.amount });
  saveDB(db);

  broadcast('NEW_DONATION', donation);

  res.status(201).json({
    success: true,
    message: 'عطیہ کامیابی سے محفوظ ہو گیا!',
    receiptId: donationId,
    data: donation
  });
});

// --- Volunteers API ---
app.get('/api/volunteers', (req, res) => {
  const db = loadDB();
  res.json({ success: true, count: db.volunteers.length, data: db.volunteers });
});

app.post('/api/volunteers', (req, res) => {
  const { name, phone, city, skill } = req.body;
  if (!name || !phone || !city) {
    return res.status(400).json({ success: false, message: 'نام، موبائل نمبر اور شہر لازمی ہیں۔' });
  }

  const db = loadDB();
  const volunteer = {
    id: 'VOL-' + Math.floor(1000 + Math.random() * 9000),
    name,
    phone,
    city,
    skill: skill || 'عام رضاکارانہ خدمات',
    joinedAt: new Date().toISOString()
  };

  db.volunteers.unshift(volunteer);
  saveDB(db);

  broadcast('NEW_VOLUNTEER', volunteer);

  res.status(201).json({
    success: true,
    message: 'رضاکار کامیابی سے رجسٹر ہو گیا!',
    data: volunteer
  });
});

// --- Overall Analytics & Dashboard Summary ---
app.get('/api/stats', (req, res) => {
  const db = loadDB();
  const totalDonations = db.donations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  const pendingRequests = db.requests.filter(r => r.status === 'Pending').length;
  const completedRequests = db.requests.filter(r => r.status === 'Completed' || r.status === 'Approved').length;

  res.json({
    success: true,
    stats: {
      totalRequests: db.requests.length,
      pendingRequests,
      completedRequests,
      totalDonationsAmount: totalDonations,
      donationsCount: db.donations.length,
      volunteersCount: db.volunteers.length
    }
  });
});

// Start Server
server.listen(PORT, () => {
  console.log(`[🚀 Khair Ummah Gateway] Node.js server running on port ${PORT}`);
});
