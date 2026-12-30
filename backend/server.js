const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const bugRoutes = require('./routes/bugRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Load environment variables from backend/.env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const allowedOrigin = process.env.CLIENT_URL;
app.use(
  cors(
    allowedOrigin
      ? { origin: allowedOrigin }
      : { origin: true }
  )
);
app.use(express.json());

// Health check route
app.get('/api/health', (req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const state = dbStates[mongoose.connection.readyState] || 'unknown';
  const healthy = mongoose.connection.readyState === 1;

  res.status(healthy ? 200 : 503).json({
    success: healthy,
    message: healthy ? 'BugTrack API is running' : 'BugTrack API is unavailable',
    database: state,
  });
});

// API Routes
app.use('/api/bugs', bugRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 and centralized error handlers
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB Atlas, then start the HTTP server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`BugTrack backend server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exitCode = 1;
  }
};

startServer();
