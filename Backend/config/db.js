/**
 * MongoDB connection – use this same URI in MongoDB Compass to view/edit data.
 * Default: mongodb://127.0.0.1:27017/shiv_enterprises
 */
const mongoose = require('mongoose');

const LOCAL_MONGO_URI = 'mongodb://127.0.0.1:27017/shiv_enterprises';
let lastDbError = null;
let connectingPromise = null;
let retryTimer = null;

async function connectDB(attempt = 1) {
  if (mongoose.connection.readyState === 1) {
    lastDbError = null;
    return true;
  }
  if (connectingPromise) {
    return connectingPromise;
  }

  const MONGO_URI = process.env.MONGO_URI || LOCAL_MONGO_URI;
  const isProd = process.env.NODE_ENV === 'production';

  connectingPromise = (async () => {
    try {
      await mongoose.connect(MONGO_URI, {
        serverSelectionTimeoutMS: 15000,
        family: 4,
      });
      lastDbError = null;
      console.log('MongoDB connected at', mongoose.connection.host);
      const { seedUsers } = require('./seed');
      await seedUsers();
      return true;
    } catch (err) {
      lastDbError = err.message;
      console.error(`MongoDB primary connection error (attempt ${attempt}):`, err.message);

      if (!isProd && MONGO_URI !== LOCAL_MONGO_URI) {
        console.log('Attempting fallback to local MongoDB at 127.0.0.1:27017...');
        try {
          await mongoose.connect(LOCAL_MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
            family: 4,
          });
          lastDbError = null;
          console.log('MongoDB connected locally at', mongoose.connection.host);
          const { seedUsers } = require('./seed');
          await seedUsers();
          return true;
        } catch (fallbackErr) {
          lastDbError = fallbackErr.message;
          console.error('Local MongoDB fallback error:', fallbackErr.message);
        }
      }

      if (isProd) {
        console.error('Verify MONGO_URI in Render Environment Variables and ensure MongoDB Atlas cluster is active & allows 0.0.0.0/0.');
        if (!retryTimer) {
          const delayMs = Math.min(attempt * 5000, 30000);
          console.log(`Retrying MongoDB connection in ${delayMs / 1000}s...`);
          retryTimer = setTimeout(() => {
            retryTimer = null;
            connectDB(attempt + 1);
          }, delayMs);
        }
      }

      return false;
    } finally {
      connectingPromise = null;
    }
  })();

  return connectingPromise;
}

function getDbStatus() {
  return {
    connected: mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
    error: mongoose.connection.readyState === 1 ? null : lastDbError,
  };
}

mongoose.connection.on('connected', () => {
  lastDbError = null;
});
mongoose.connection.on('disconnected', () => console.log('MongoDB disconnected'));
mongoose.connection.on('error', (err) => {
  lastDbError = err.message;
  console.error('MongoDB error:', err.message);
});

module.exports = { connectDB, getDbStatus };
