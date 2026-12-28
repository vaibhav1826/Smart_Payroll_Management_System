const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');

const { connectDB, getDbStatus } = require('./config/db');
const { requireDB } = require('./middleware/dbReady');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const payrollRoutes = require('./routes/payrollRoutes');
const shiftRoutes = require('./routes/shiftRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const salaryStructureRoutes = require('./routes/salaryStructureRoutes');
const auditRoutes = require('./routes/auditRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const supervisorRoutes = require('./routes/supervisorRoutes');
const managerRoutes = require('./routes/managerRoutes');
const contractorRoutes = require('./routes/contractorRoutes');
const industryRoutes = require('./routes/industryRoutes');

const app = express();
const PORT = process.env.PORT || 4000;

// Trust Render / reverse proxy headers for secure cookies & client IP
app.set('trust proxy', 1);

const ALLOWED_ORIGINS = [
  process.env.FRONTEND_URL,
  process.env.CORS_ORIGIN,
  process.env.RENDER_EXTERNAL_URL,
  'http://localhost:3000',
  'http://localhost:5173',
]
  .flatMap((v) => (v ? v.split(',').map((s) => s.trim()) : []))
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (same-origin, Postman, mobile apps, curl)
    if (!origin) return cb(null, true);
    if (origin.endsWith('.vercel.app') || origin.endsWith('.onrender.com')) return cb(null, true);
    if (origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) return cb(null, true);
    if (ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    cb(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Ensure local upload directory exists
const uploadsDir = path.join(__dirname, 'uploads', 'employees');
fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes (DB-backed routes fail fast with 503 instead of 10s buffering timeouts)
app.use('/api/auth', requireDB, authRoutes);
app.use('/api/employees', requireDB, employeeRoutes);
app.use('/api/departments', requireDB, departmentRoutes);
app.use('/api/payroll', requireDB, payrollRoutes);
app.use('/api/shifts', requireDB, shiftRoutes);
app.use('/api/attendance', requireDB, attendanceRoutes);
app.use('/api/leaves', requireDB, leaveRoutes);
app.use('/api/salary-structures', requireDB, salaryStructureRoutes);
app.use('/api/audit-logs', requireDB, auditRoutes);
app.use('/api/notifications', requireDB, notificationRoutes);
app.use('/api/supervisors', requireDB, supervisorRoutes);
app.use('/api/managers', requireDB, managerRoutes);
app.use('/api/contractors', requireDB, contractorRoutes);
app.use('/api/industries', requireDB, industryRoutes);

// Health check endpoints (used by Render)
app.get('/api/ping', (req, res) => {
  const db = getDbStatus();
  res.json({
    ok: true,
    dbConnected: db.connected,
    dbError: db.error,
    env: process.env.NODE_ENV || 'development',
  });
});

// Configure Nodemailer transporter based on .env
const smtpPort = Number(process.env.SMTP_PORT) || 587;
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: smtpPort,
  secure: smtpPort === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, message: 'All fields are required.' });
  }

  // If SMTP is not configured, just log to console to prevent crashing in dev
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('⚠️ [Mock Email] Contact form received:', { name, email, message });
    return res.json({ ok: true, message: 'Message received (SMTP not configured).' });
  }

  try {
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message);

    const mailOptions = {
      from: `"Shiv Enterprises Contact" <${process.env.SMTP_USER}>`,
      replyTo: email,
      to: process.env.SMTP_USER,
      subject: `New Contact Inquiry from ${name}`,
      text: `You have a new message from ${name} (${email}):\n\n${message}`,
      html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                <h2 style="color: #CC0000; border-bottom: 2px solid #CC0000; padding-bottom: 10px;">New Contact Request</h2>
                <p><strong>Name:</strong> ${safeName}</p>
                <p><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
                <p><strong>Message:</strong></p>
                <div style="background: #f9f9f9; padding: 15px; border-left: 4px solid #CC0000; border-radius: 4px; white-space: pre-wrap;">${safeMessage}</div>
                <p style="margin-top: 30px; font-size: 12px; color: #888;">This email was automatically generated from the Shiv Enterprises website contact form.</p>
            </div>
          `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✅ Email successfully sent from ${email}`);
    res.json({ ok: true, message: 'Contact email sent successfully!' });
  } catch (error) {
    console.error('❌ Error sending contact email:', error);
    res.status(500).json({ ok: false, message: 'Failed to send email. Please try again later.' });
  }
});

// Return JSON 404 for unknown /api routes instead of falling through to SPA HTML
app.all('/api/*', (req, res) => {
  res.status(404).json({ ok: false, message: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

// Serve built frontend in production when dist exists
const frontendDistDir = path.join(__dirname, '../Frontend/dist');
const frontendIndexHtml = path.join(frontendDistDir, 'index.html');
if (process.env.NODE_ENV === 'production' && fs.existsSync(frontendIndexHtml)) {
  app.use(express.static(frontendDistDir));
  app.get('*', (req, res) => {
    res.sendFile(frontendIndexHtml);
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      ok: true,
      service: 'Shiv Enterprises API',
      mode: process.env.NODE_ENV || 'development',
      dbConnected: mongoose.connection.readyState === 1,
    });
  });
}

// Global JSON error handler (must be last)
app.use(errorHandler);

async function startServer() {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
  await connectDB();
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
});
