import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

// Fix for __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

// Connect to MongoDB
const connectDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/realtime-chat');
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    console.log('🔄 Continuing without database...');
    return false;
  }
};

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: '🚀 Server is running!',
    environment: process.env.NODE_ENV,
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/test', (req, res) => {
  res.json({ 
    success: true,
    message: '✅ API is working perfectly!',
    version: '1.0.0',
    features: ['Real-time chat', 'User authentication', 'Socket.io']
  });
});

// Serve a simple frontend for now
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Real-Time Chat App</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
            .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            h1 { color: #333; }
            .status { padding: 10px; border-radius: 5px; margin: 10px 0; }
            .success { background: #d4edda; color: #155724; }
            .info { background: #d1ecf1; color: #0c5460; }
            .endpoints { margin-top: 20px; }
            .endpoint { background: #f8f9fa; padding: 10px; margin: 5px 0; border-left: 4px solid #007bff; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🚀 Real-Time Chat App</h1>
            <div class="status success">
                <strong>✅ Server is running!</strong>
            </div>
            <div class="status info">
                <strong>🌍 Environment:</strong> ${process.env.NODE_ENV || 'development'}<br>
                <strong>📊 Database:</strong> ${mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Disconnected ❌'}
            </div>
            
            <div class="endpoints">
                <h3>API Endpoints:</h3>
                <div class="endpoint">
                    <strong>GET /api/health</strong> - Server health check
                </div>
                <div class="endpoint">
                    <strong>GET /api/test</strong> - API test endpoint
                </div>
                
                <h3>Next Steps:</h3>
                <ul>
                    <li>Build React frontend</li>
                    <li>Fix MongoDB connection</li>
                    <li>Implement chat features</li>
                </ul>
            </div>
        </div>
    </body>
    </html>
  `);
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('👤 User connected:', socket.id);
  
  // Handle chat messages
  socket.on('send_message', (data) => {
    console.log('💬 Message received:', data);
    // Broadcast to all other users
    socket.broadcast.emit('receive_message', data);
  });
  
  socket.on('disconnect', () => {
    console.log('👤 User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

// Start server
connectDB().then((dbConnected) => {
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`🎉 Server started successfully!`);
    console.log(`📍 Port: ${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
    console.log(`🔗 MongoDB: ${dbConnected ? 'Connected ✅' : 'Disconnected ❌'}`);
    console.log(`🚀 Live at: https://realtime-chat-app-production-b938.up.railway.app`);
  });
});