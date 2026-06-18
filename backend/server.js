import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

let slots = [
  { id: 1, time: '08:00 AM - 10:00 AM', period: 'morning', capacity: 3, booked: 3, isEco: true, surge: 1.0 },
  { id: 2, time: '10:00 AM - 12:00 PM', period: 'morning', capacity: 5, booked: 4, isEco: false, surge: 1.2 },
  { id: 3, time: '01:00 PM - 03:00 PM', period: 'afternoon', capacity: 4, booked: 1, isEco: true, surge: 1.0 },
];

// --- HEALTH CHECK ENDPOINT (For UptimeRobot) ---
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'active', message: 'Server is awake' });
});

// --- AUTHENTICATION ENDPOINT ---
// In a real app, this uses bcrypt and a real database. We are simulating it for the interview.
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  if (username === 'admin' && password === 'admin123') {
    return res.json({ success: true, token: 'mock-jwt-admin-token', role: 'admin' });
  } else if (username === 'user' && password === 'user123') {
    return res.json({ success: true, token: 'mock-jwt-user-token', role: 'customer' });
  }
  
  res.status(401).json({ success: false, message: 'Invalid credentials' });
});

// --- SLOT ENDPOINTS ---
app.get('/api/slots', (req, res) => {
  res.json(slots);
});

app.post('/api/book/:id', (req, res) => {
  const slotIndex = slots.findIndex(s => s.id === parseInt(req.params.id));
  if (slotIndex !== -1 && slots[slotIndex].booked < slots[slotIndex].capacity) {
    slots[slotIndex].booked += 1;
    res.json({ success: true, slot: slots[slotIndex] });
  } else {
    res.status(400).json({ success: false, message: 'Slot unavailable' });
  }
});

app.post('/api/admin/reset/:id', (req, res) => {
  const slotIndex = slots.findIndex(s => s.id === parseInt(req.params.id));
  if (slotIndex !== -1) {
    slots[slotIndex].booked = 0;
    res.json({ success: true, slot: slots[slotIndex] });
  } else {
    res.status(404).json({ success: false, message: 'Slot not found' });
  }
});

// NEW: Add a brand new slot to the database
app.post('/api/admin/slots', (req, res) => {
  const { time, period, capacity, isEco, surge } = req.body;
  
  const newSlot = {
    id: slots.length > 0 ? Math.max(...slots.map(s => s.id)) + 1 : 1, // Auto-increment ID
    time,
    period,
    capacity: parseInt(capacity),
    booked: 0, // Always starts at 0
    isEco: Boolean(isEco),
    surge: parseFloat(surge) || 1.0
  };
  
  slots.push(newSlot);
  res.json({ success: true, slot: newSlot });
});

// Render dynamic port configuration
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));