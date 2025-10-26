🚀 Real-Time Chat Application

A modern, full-stack real-time chat application built with React, Node.js, Express, Socket.io, and MongoDB. Features real-time messaging, user authentication, online status, typing indicators, and message reactions.
✨ Features

    Real-time Messaging - Instant message delivery using Socket.io

    User Authentication - Secure JWT-based authentication

    Global Chat Room - Public chat room for all users

    Private Messaging - One-on-one private conversations

    Online Status - See who's online in real-time

    Typing Indicators - Know when someone is typing

    Message Reactions - React to messages with emojis

    Responsive Design - Works on desktop and mobile devices

    Read Receipts - See when messages are read

    User Presence - Real-time user join/leave notifications

🛠️ Tech Stack
Frontend

    React 18 - Modern UI library

    React Router DOM - Client-side routing

    Socket.io Client - Real-time communication

    Axios - HTTP client for API calls

    Vite - Fast build tool and dev server

    CSS3 - Custom styling with modern features

Backend

    Node.js - Runtime environment

    Express.js - Web application framework

    Socket.io - Real-time bidirectional communication

    MongoDB - NoSQL database

    Mongoose - MongoDB object modeling

    JWT - JSON Web Tokens for authentication

    bcryptjs - Password hashing

    Helmet - Security middleware

    CORS - Cross-origin resource sharing

📦 Installation
Prerequisites

    Node.js (v18 or higher)

    MongoDB (local installation or MongoDB Atlas)

Setup Instructions

    Clone the repository
    bash

git clone https://github.com/Robinhood-j/realtime-chat-app.git
cd realtime-chat-app

Setup Backend
bash

cd server
npm install

Setup Frontend
bash

cd ../client
npm install

Environment Configuration

Create server/.env file:
env

NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/realtime-chat
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_secure
CLIENT_URL=http://localhost:5173

Start the Application

Start MongoDB (in separate terminal):
bash

mongod

Start Backend Server (in separate terminal):
bash

cd server
npm run dev

Start Frontend Client (in separate terminal):
bash

cd client
npm run dev

    Access the Application

        Frontend: http://localhost:5173

        Backend API: http://localhost:5000

🗂️ Project Structure
text

realtime-chat-app/
├── client/                 # React frontend
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   │   ├── Sidebar.jsx
│   │   │   ├── MessageList.jsx
│   │   │   ├── MessageInput.jsx
│   │   │   └── ChatHeader.jsx
│   │   ├── pages/         # Page components
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Chat.jsx
│   │   ├── services/      # API services
│   │   │   ├── socket.js
│   │   │   └── api.js
│   │   ├── context/       # React context
│   │   │   └── ChatContext.jsx
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # React entry point
│   ├── package.json
│   └── vite.config.js
├── server/                # Express backend
│   ├── config/
│   │   └── database.js    # MongoDB connection
│   ├── controllers/       # Route controllers
│   │   ├── authController.js
│   │   └── messageController.js
│   ├── models/           # Mongoose models
│   │   ├── User.js
│   │   ├── Message.js
│   │   └── Room.js
│   ├── routes/           # API routes
│   │   ├── authRoutes.js
│   │   └── messageRoutes.js
│   ├── middleware/       # Custom middleware
│   │   └── authMiddleware.js
│   ├── server.js         # Main server file
│   └── package.json
└── README.md

🔌 API Endpoints
Authentication

    POST /api/auth/register - User registration

    POST /api/auth/login - User login

    GET /api/auth/users - Get all users (protected)

Messages

    GET /api/messages - Get global messages (protected)

    GET /api/messages/private/:userId - Get private messages (protected)

Socket.io Events
Client to Server

    send_message - Send message to global chat

    send_private_message - Send private message

    typing_start - Start typing indicator

    typing_stop - Stop typing indicator

    react_to_message - Add reaction to message

    mark_messages_read - Mark messages as read

    join_room - Join a chat room

    leave_room - Leave a chat room

Server to Client

    new_message - New message in global chat

    new_private_message - New private message

    user_typing - User typing indicator

    user_online - User came online

    user_offline - User went offline

    online_users - List of online users

    message_reacted - Message reaction update

    messages_read - Messages were read

🎯 Usage

    Register a new account at the registration page

    Login with your credentials

    Join the global chat to message everyone

    Click on any user to start a private conversation

    See typing indicators when someone is typing

    React to messages using emoji reactions

    See online/offline status of all users

🔒 Authentication Flow

    JWT tokens are used for authentication

    Tokens are stored in localStorage

    Protected routes require valid authentication

    Socket.io connections are authenticated with JWT

    Automatic token refresh and logout on token expiration

🚀 Deployment
Frontend Deployment (Vercel)

    Build the project
    bash

cd client
npm run build

Deploy to Vercel
bash

npm install -g vercel
vercel --prod

    Environment Variables on Vercel

        VITE_SERVER_URL: Your backend deployment URL

Backend Deployment (Vercel)

    Prepare for deployment
    bash

cd server

Deploy to Vercel
bash

vercel --prod

    Environment Variables on Vercel

        MONGODB_URI: Your MongoDB Atlas connection string

        JWT_SECRET: Your JWT secret key

        CLIENT_URL: Your frontend deployment URL

        NODE_ENV: production

MongoDB Atlas Setup

    Create a MongoDB Atlas account

    Create a new cluster

    Get connection string

    Add your IP to whitelist

    Update MONGODB_URI in production environment

🤝 Contributing

    Fork the repository

    Create a feature branch: git checkout -b feature/amazing-feature

    Commit your changes: git commit -m 'Add amazing feature'

    Push to the branch: git push origin feature/amazing-feature

    Open a Pull Request

🐛 Troubleshooting
Common Issues

MongoDB Connection Error:

    Ensure MongoDB is running locally or MongoDB Atlas connection string is correct

    Check network connectivity

    Verify database permissions

Socket.io Connection Issues:

    Check CORS configuration

    Verify authentication token

    Ensure WebSocket support

Build Errors:

    Clear node_modules and reinstall dependencies

    Check for syntax errors

    Verify all environment variables are set

📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
👨‍💻 Author

Robinhood Waweru

    GitHub: @Robinhood-j

    Portfolio: [Coming Soon]

    LinkedIn: Robinhood Waweru

🙏 Acknowledgments

    Socket.io community and documentation

    MongoDB for excellent database service

    Vercel for seamless deployment

    Open source libraries that made this project possible

📞 Support

If you have any questions or run into issues, please open an issue on GitHub or contact me directly.

Happy Chatting! 💬

Built with ❤️ using the MERN stack and Socket.io