/**
 * MongoDB connection – use this same URI in MongoDB Compass to view/edit data.
 * Default: mongodb://127.0.0.1:27017/shiv_enterprises
 */
const mongoose = require('mongoose');

const LOCAL_MONGO_URI = 'mongodb://127.0.0.1:27017/shiv_enterprises';

async function connectDB(attempt = 1) {
  const MONGO_URI = process.env.MONGO_URI || LOCAL_MONGO_URI;
  const isProd = process.env.NODE_ENV === 'production';

  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log('MongoDB connected at', mongoose.connection.host);
    const { seedUsers } = require('./seed');
    await seedUsers();
    return true;
  } catch (err) {
    console.error(`MongoDB primary connection error (attempt ${attempt}):`, err.message);

    if (!isProd && MONGO_URI !== LOCAL_MONGO_URI) {
      console.log('Attempting fallback to local MongoDB at 127.0.0.1:27017...');
      try {
        await mongoose.connect(LOCAL_MONGO_URI, { serverSelectionTimeoutMS: 5000 });
        console.log('MongoDB connected locally at', mongoose.connection.host);
        const { seedUsers } = require('./seed');
        await seedUsers();
        return true;
      } catch (fallbackErr) {
        console.error('Local MongoDB fallback error:', fallbackErr.message);
      }
    }

    if (isProd) {
      console.error('Check MONGO_URI in Render Environment Variables and ensure MongoDB Atlas allows 0.0.0.0/0.');
      if (attempt < 5) {
        const delayMs = attempt * 5000;
        console.log(`Retrying MongoDB connection in ${delayMs / 1000}s...`);
        setTimeout(() => connectDB(attempt + 1), delayMs);
      }
    }

    return false;
  }
}

mongoose.connection.on('disconnected', () => console.log('MongoDB disconnected'));
mongoose.connection.on('error', (err) => console.error('MongoDB error:', err));

module.exports = { connectDB };
