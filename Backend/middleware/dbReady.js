const mongoose = require('mongoose');
const { connectDB, getDbStatus } = require('../config/db');

/**
 * Ensures MongoDB is connected before running DB-backed route handlers,
 * preventing 10s Mongoose buffering timeouts and returning an immediate 503.
 */
async function requireDB(req, res, next) {
    if (mongoose.connection.readyState === 1) {
        return next();
    }

    // Trigger one connection attempt if currently disconnected
    if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 2) {
        await Promise.race([
            connectDB(),
            new Promise((resolve) => setTimeout(resolve, 4000)),
        ]);
    }

    if (mongoose.connection.readyState === 1) {
        return next();
    }

    const { error } = getDbStatus();
    return res.status(503).json({
        ok: false,
        message: 'Database unavailable. Verify MONGO_URI in server environment and ensure MongoDB Atlas cluster is active & allows 0.0.0.0/0.',
        dbError: error || 'Not connected',
    });
}

module.exports = { requireDB };
