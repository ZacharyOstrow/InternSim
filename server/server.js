require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const ticketRoutes = require('./routes/tickets');
const progressRoutes = require('./routes/progress');
const authRoutes = require('./routes/auth');

if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is not set in .env — auth will not work. Restart the server.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('MongoDB connected');
    const db = mongoose.connection;

    // Drop legacy sessionId indexes that remain from the pre-auth schema.
    // Without this, new documents (which have no sessionId) all get
    // sessionId:null and the unique constraint fires on the second insert.
    await db.collection('userprogreses').dropIndex('sessionId_1').catch(() => {});
    await db.collection('attempts').dropIndex('sessionId_1').catch(() => {});

    // Remove orphaned docs that predate the userId field so they don't
    // block the new userId unique index from being created cleanly.
    await db.collection('userprogreses').deleteMany({ userId: { $exists: false } });
    await db.collection('attempts').deleteMany({ userId: { $exists: false } });

    console.log('Schema migration complete');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/progress', progressRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve React build in production
const clientDist = path.join(__dirname, '../client/dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`InternSim server running on port ${PORT}`);
});
