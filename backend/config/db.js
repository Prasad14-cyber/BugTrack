const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the MONGODB_URI environment variable.
 * Exits gracefully with a clear message if the URI is missing or connection fails.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<username>') || uri.includes('<password>')) {
    console.error('MongoDB Error: MONGODB_URI is missing or still uses placeholder values.');
    console.error('Please copy backend/.env.example to backend/.env and add your MongoDB Atlas connection string.');
    throw new Error('MongoDB configuration is missing or invalid');
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    console.error('Tips: Check your username/password, network access (IP whitelist), and connection string in backend/.env.');
    throw error;
  }
};

module.exports = connectDB;
