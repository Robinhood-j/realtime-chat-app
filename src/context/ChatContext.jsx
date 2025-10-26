import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { socketService } from '../services/socket';
import { authService, messageService } from '../services/api';

const ChatContext = createContext();

const initialState = {
  user: null,
  users: [],
  messages: [],
  privateMessages: {},
  onlineUsers: [],
  currentChat: { type: 'global', id: 'global' },
  typingUsers: [],
  loading: false,
  error: null,
  isConnected: false
};

const chatReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    
    case 'SET_USER':
      return { ...state, user: action.payload };
    
    case 'SET_USERS':
      return { ...state, users: action.payload };
    
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload };
    
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload]
      };
    
    case 'ADD_PRIVATE_MESSAGE':
      const { senderId, message } = action.payload;
      const currentPrivateMessages = state.privateMessages[senderId] || [];
      
      return {
        ...state,
        privateMessages: {
          ...state.privateMessages,
          [senderId]: [...currentPrivateMessages, message]
        }
      };
    
    case 'SET_ONLINE_USERS':
      return { ...state, onlineUsers: action.payload };
    
    case 'USER_ONLINE':
      return {
        ...state,
        onlineUsers: [...state.onlineUsers, action.payload]
      };
    
    case 'USER_OFFLINE':
      return {
        ...state,
        onlineUsers: state.onlineUsers.filter(user => user.userId !== action.payload.userId)
      };
    
    case 'SET_CURRENT_CHAT':
      return { ...state, currentChat: action.payload };
    
    case 'SET_TYPING_USER':
      const { userId, isTyping } = action.payload;
      
      if (isTyping) {
        return {
          ...state,
          typingUsers: [...state.typingUsers.filter(u => u.userId !== userId), action.payload]
        };
      } else {
        return {
          ...state,
          typingUsers: state.typingUsers.filter(u => u.userId !== userId)
        };
      }
    
    case 'SET_CONNECTION_STATUS':
      return { ...state, isConnected: action.payload };
    
    case 'LOGOUT':
      return {
        ...initialState,
        user: null
      };
    
    default:
      return state;
  }
};

export const ChatProvider = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  // Initialize socket connection when user is authenticated
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      dispatch({ type: 'SET_USER', payload: JSON.parse(user) });
      
      const socket = socketService.connect(token);
      
      // Socket event listeners
      socket.on('connect', () => {
        dispatch({ type: 'SET_CONNECTION_STATUS', payload: true });
      });
      
      socket.on('disconnect', () => {
        dispatch({ type: 'SET_CONNECTION_STATUS', payload: false });
      });
      
      socket.on('new_message', (message) => {
        if (state.currentChat.type === 'global' && state.currentChat.id === 'global') {
          dispatch({ type: 'ADD_MESSAGE', payload: message });
        }
      });
      
      socket.on('new_private_message', (message) => {
        const senderId = message.sender._id === state.user?._id ? message.receiver._id : message.sender._id;
        dispatch({ 
          type: 'ADD_PRIVATE_MESSAGE', 
          payload: { senderId, message } 
        });
      });
      
      socket.on('online_users', (users) => {
        dispatch({ type: 'SET_ONLINE_USERS', payload: users });
      });
      
      socket.on('user_online', (user) => {
        dispatch({ type: 'USER_ONLINE', payload: user });
      });
      
      socket.on('user_offline', (user) => {
        dispatch({ type: 'USER_OFFLINE', payload: user });
      });
      
      socket.on('user_typing', (data) => {
        dispatch({ type: 'SET_TYPING_USER', payload: data });
      });
      
      socket.on('message_reacted', (message) => {
        // Update message with reaction
        if (message.room === 'global') {
          dispatch({
            type: 'SET_MESSAGES',
            payload: state.messages.map(msg => 
              msg._id === message._id ? message : msg
            )
          });
        }
      });
      
      // Load initial data
      loadInitialData();
    }
    
    return () => {
      socketService.disconnect();
    };
  }, [state.user?._id, state.currentChat]);

  const loadInitialData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      // Load users
      const usersResponse = await authService.getUsers();
      dispatch({ type: 'SET_USERS', payload: usersResponse.data.data });
      
      // Load global messages
      const messagesResponse = await messageService.getMessages({ limit: 50 });
      dispatch({ type: 'SET_MESSAGES', payload: messagesResponse.data.data });
      
    } catch (error) {
      dispatch({ 
        type: 'SET_ERROR', 
        payload: error.response?.data?.message || 'Failed to load data' 
      });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const actions = {
    login: async (credentials) => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        const response = await authService.login(credentials);
        
        const { user, token } = response.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        dispatch({ type: 'SET_USER', payload: user });
        dispatch({ type: 'CLEAR_ERROR' });
        
        // Initialize socket connection
        socketService.connect(token);
        
        return response.data;
      } catch (error) {
        dispatch({ 
          type: 'SET_ERROR', 
          payload: error.response?.data?.message || 'Login failed' 
        });
        throw error;
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },

    register: async (userData) => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        const response = await authService.register(userData);
        
        const { user, token } = response.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        dispatch({ type: 'SET_USER', payload: user });
        dispatch({ type: 'CLEAR_ERROR' });
        
        // Initialize socket connection
        socketService.connect(token);
        
        return response.data;
      } catch (error) {
        dispatch({ 
          type: 'SET_ERROR', 
          payload: error.response?.data?.message || 'Registration failed' 
        });
        throw error;
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },

    logout: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      socketService.disconnect();
      dispatch({ type: 'LOGOUT' });
    },

    sendMessage: (content, room = 'global') => {
      const socket = socketService.getSocket();
      if (socket) {
        socket.emit('send_message', { content, room });
      }
    },

    sendPrivateMessage: (content, receiverId) => {
      const socket = socketService.getSocket();
      if (socket) {
        socket.emit('send_private_message', { content, receiverId });
        
        // Mark messages as read
        socket.emit('mark_messages_read', { senderId: receiverId });
      }
    },

    setCurrentChat: (chat) => {
      dispatch({ type: 'SET_CURRENT_CHAT', payload: chat });
      
      // Load messages for the chat
      if (chat.type === 'private') {
        loadPrivateMessages(chat.id);
      } else {
        loadGlobalMessages();
      }
    },

    startTyping: (receiverId = null) => {
      const socket = socketService.getSocket();
      if (socket) {
        const data = receiverId ? { receiverId } : { room: 'global' };
        socket.emit('typing_start', data);
      }
    },

    stopTyping: (receiverId = null) => {
      const socket = socketService.getSocket();
      if (socket) {
        const data = receiverId ? { receiverId } : { room: 'global' };
        socket.emit('typing_stop', data);
      }
    },

    reactToMessage: (messageId, reaction) => {
      const socket = socketService.getSocket();
      if (socket) {
        socket.emit('react_to_message', { messageId, reaction });
      }
    },

    loadGlobalMessages: async () => {
      try {
        const response = await messageService.getMessages({ limit: 50 });
        dispatch({ type: 'SET_MESSAGES', payload: response.data.data });
      } catch (error) {
        dispatch({ 
          type: 'SET_ERROR', 
          payload: error.response?.data?.message || 'Failed to load messages' 
        });
      }
    },

    loadPrivateMessages: async (userId) => {
      try {
        const response = await messageService.getPrivateMessages(userId, { limit: 50 });
        dispatch({ 
          type: 'SET_PRIVATE_MESSAGES', 
          payload: { userId, messages: response.data.data } 
        });
      } catch (error) {
        dispatch({ 
          type: 'SET_ERROR', 
          payload: error.response?.data?.message || 'Failed to load private messages' 
        });
      }
    }
  };

  return (
    <ChatContext.Provider value={{ ...state, ...actions }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};