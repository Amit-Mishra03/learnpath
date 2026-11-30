const dns = require('dns');
const mongoose = require('mongoose');

const LOOPBACK_DNS = new Set(['127.0.0.1', '::1']);
let cachedConnectionPromise = null;

function applyPublicDnsFallbackIfNeeded(uri) {
  if (!uri.startsWith('mongodb+srv://')) return false;
  const currentServers = dns.getServers();
  if (currentServers.length === 0 || currentServers.every((s) => LOOPBACK_DNS.has(s))) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    return true;
  }
  return false;
}

/**
 * Connect to MongoDB using MONGO_URI from environment variables.
 * Caches the active connection promise for serverless (Vercel) warm reuse.
 */
async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri || uri.includes('<username>') || uri.includes('<cluster>')) {
    throw new Error(
      'MONGO_URI is missing or still contains placeholder values. Update server/.env with your MongoDB connection string.'
    );
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedConnectionPromise) {
    return cachedConnectionPromise;
  }

  applyPublicDnsFallbackIfNeeded(uri);

  cachedConnectionPromise = (async () => {
    try {
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      if (uri.startsWith('mongodb+srv://') && /querySrv|ECONNREFUSED/i.test(err.message)) {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        const conn = await mongoose.connect(uri);
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return conn;
      }
      cachedConnectionPromise = null;
      throw err;
    }
  })();

  return cachedConnectionPromise;
}

module.exports = connectDB;
