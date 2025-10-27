import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);

// Socket.io configuration
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// ✅ ALL ROUTES DEFINED HERE:

// Main route - FIXES THE 404 ERROR
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚀 Real-Time Chat App is Running!',
    endpoints: {
      health: '/api/health',
      test: '/api/test',
      main: '/'
    }
  });
});

// Health check - THIS ONE WORKS
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: '✅ Server is healthy!',
    timestamp: new Date().toISOString()
  });
});

// Test route - FIXES THE 404 ERROR
app.get('/api/test', (req, res) => {
  res.json({ 
    success: true,
    message: '✅ API test endpoint is working!',
    version: '1.0.0'
  });
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`✅ All routes: /, /api/health, /api/test`);
});