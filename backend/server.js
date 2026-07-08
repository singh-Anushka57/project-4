import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, getMockMode } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import summarizeRoutes from './routes/summarize.routes.js';

// Resolve directory path for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Environment variables from root or backend directory
dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : '*';

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Database connection
connectDB();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/summarize', summarizeRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'News Dashboard and AI Summarizer Backend API is running',
    mode: getMockMode() ? 'Resilient Mock Mode (In-Memory)' : 'Database Mode (MongoDB Connected)'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.stack);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

// Bind server to port
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`Backend server running on port: ${PORT}`);
  console.log(`API URL: http://localhost:${PORT}`);
  console.log(`Mode: ${getMockMode() ? 'In-Memory Mock' : 'MongoDB Mongoose'}`);
  console.log(`==================================================`);
});
