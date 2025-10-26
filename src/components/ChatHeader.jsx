import React from 'react';
import { useChat } from '../context/ChatContext';

const ChatHeader = () => {
  const { currentChat, onlineUsers, isConnected, user, logout } = useChat();

  const getOnlineCount = () => {
    if (currentChat.type === 'global') {
      return onlineUsers.length;
    }
    return onlineUsers.some(onlineUser => onlineUser.userId === currentChat.id) ? 1 : 0;
  };

  return (
    <div className="card-header flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <div className="flex items-center">
          <span 
            className={`online-status ${
              isConnected ? 'online-status-online' : 'online-status-offline'
            }`}
          ></span>
          <h2 className="text-xl font-bold text-gray-900">
            {currentChat.name}
          </h2>
        </div>
        
        <span className="text-sm text-gray-600">
          {currentChat.type === 'global' ? `${getOnlineCount()} online` : ''}
        </span>
      </div>

      <div className="flex items-center space-x-4">
        <span className="text-sm text-gray-600">
          {user.username}
        </span>
        <button
          onClick={logout}
          className="btn btn-secondary text-sm"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default ChatHeader;