import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import connectDB from './config/database.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import messageRoutes from './routes/messageRoutes.js';

// Model imports
import Message from './models/Message.js';
import User from './models/User.js';

// Middleware imports
import { authenticateSocket } from './middleware/authMiddleware.js';

dotenv.config();

const app = express();
const server = createServer(app);

// Socket.io configuration
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Connect to database
connectDB();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Server is running', 
    timestamp: new Date().toISOString() 
  });
});

// Socket.io middleware for authentication
io.use(authenticateSocket);

// Store online users
const onlineUsers = new Map();

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.userId, socket.username);

  // Add user to online users
  onlineUsers.set(socket.userId, {
    id: socket.userId,
    username: socket.username,
    socketId: socket.id
  });

  // Join user to their personal room and global room
  socket.join(socket.userId);
  socket.join('global');

  // Notify all users about online status
  io.emit('user_online', {
    userId: socket.userId,
    username: socket.username
  });

  // Send current online users to the connected user
  socket.emit('online_users', Array.from(onlineUsers.values()));

  // Handle joining a room
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.username} joined room: ${roomId}`);
  });

  // Handle leaving a room
  socket.on('leave_room', (roomId) => {
    socket.leave(roomId);
    console.log(`User ${socket.username} left room: ${roomId}`);
  });

  // Handle global message
  socket.on('send_message', async (data) => {
    try {
      const { content, room = 'global' } = data;
      
      // Save message to database
      const message = await Message.create({
        content,
        sender: socket.userId,
        room
      });

      // Populate sender info
      await message.populate('sender', 'username avatar');

      // Broadcast message to room
      io.to(room).emit('new_message', message);

      console.log(`Message sent to ${room} by ${socket.username}`);
    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('message_error', { error: 'Failed to send message' });
    }
  });

  // Handle private message
  socket.on('send_private_message', async (data) => {
    try {
      const { content, receiverId } = data;
      
      // Save private message to database
      const message = await Message.create({
        content,
        sender: socket.userId,
        receiver: receiverId
      });

      // Populate sender info
      await message.populate('sender', 'username avatar');
      await message.populate('receiver', 'username avatar');

      // Send to sender
      socket.emit('new_private_message', message);

      // Send to receiver if online
      const receiverSocket = onlineUsers.get(receiverId);
      if (receiverSocket) {
        io.to(receiverId).emit('new_private_message', message);
      }

      console.log(`Private message sent from ${socket.username} to ${receiverId}`);
    } catch (error) {
      console.error('Error sending private message:', error);
      socket.emit('message_error', { error: 'Failed to send private message' });
    }
  });

  // Handle typing indicators
  socket.on('typing_start', (data) => {
    const { room = 'global', receiverId } = data;
    
    if (receiverId) {
      // Private chat typing
      const receiverSocket = onlineUsers.get(receiverId);
      if (receiverSocket) {
        io.to(receiverId).emit('user_typing', {
          userId: socket.userId,
          username: socket.username,
          isTyping: true
        });
      }
    } else {
      // Room typing
      socket.to(room).emit('user_typing', {
        userId: socket.userId,
        username: socket.username,
        isTyping: true
      });
    }
  });

  socket.on('typing_stop', (data) => {
    const { room = 'global', receiverId } = data;
    
    if (receiverId) {
      // Private chat typing stop
      const receiverSocket = onlineUsers.get(receiverId);
      if (receiverSocket) {
        io.to(receiverId).emit('user_typing', {
          userId: socket.userId,
          username: socket.username,
          isTyping: false
        });
      }
    } else {
      // Room typing stop
      socket.to(room).emit('user_typing', {
        userId: socket.userId,
        username: socket.username,
        isTyping: false
      });
    }
  });

  // Handle message reactions
  socket.on('react_to_message', async (data) => {
    try {
      const { messageId, reaction } = data;
      
      const message = await Message.findById(messageId);
      if (!message) {
        socket.emit('reaction_error', { error: 'Message not found' });
        return;
      }

      // Remove existing reaction from this user
      message.reactions = message.reactions.filter(
        r => r.user.toString() !== socket.userId
      );

      // Add new reaction
      message.reactions.push({
        user: socket.userId,
        reaction
      });

      await message.save();
      await message.populate('reactions.user', 'username');

      // Broadcast reaction to all users in the appropriate room
      if (message.room) {
        io.to(message.room).emit('message_reacted', message);
      } else if (message.receiver) {
        // For private messages, notify both users
        io.to(message.sender.toString()).emit('message_reacted', message);
        io.to(message.receiver.toString()).emit('message_reacted', message);
      }
    } catch (error) {
      console.error('Error reacting to message:', error);
      socket.emit('reaction_error', { error: 'Failed to react to message' });
    }
  });

  // Handle read receipts for private messages
  socket.on('mark_messages_read', async (data) => {
    try {
      const { senderId } = data;
      
      await Message.updateMany(
        {
          sender: senderId,
          receiver: socket.userId,
          isRead: false
        },
        { isRead: true }
      );

      // Notify sender that messages were read
      const senderSocket = onlineUsers.get(senderId);
      if (senderSocket) {
        io.to(senderId).emit('messages_read', {
          readerId: socket.userId,
          readerUsername: socket.username
        });
      }
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  });

  // Handle disconnect
  socket.on('disconnect', async () => {
    console.log('User disconnected:', socket.userId);

    // Remove user from online users
    onlineUsers.delete(socket.userId);

    // Update user's online status in database
    try {
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: false,
        lastSeen: new Date()
      });
    } catch (error) {
      console.error('Error updating user status:', error);
    }

    // Notify all users about offline status
    io.emit('user_offline', {
      userId: socket.userId,
      username: socket.username
    });
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Socket.io server ready for connections`);
});