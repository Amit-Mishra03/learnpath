const mongoose = require('mongoose');

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 */
async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri || uri.includes('<username>') || uri.includes('<cluster>')) {
    throw new Error(
      'MONGO_URI is missing or still contains placeholder values. Update server/.env with your MongoDB connection string.'
    );
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

module.exports = connectDB;
