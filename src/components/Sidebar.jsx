import React from 'react';
import { useChat } from '../context/ChatContext';

const Sidebar = () => {
  const { 
    users, 
    onlineUsers, 
    currentChat, 
    setCurrentChat,
    user: currentUser 
  } = useChat();

  const isUserOnline = (userId) => {
    return onlineUsers.some(onlineUser => onlineUser.userId === userId);
  };

  const handleUserClick = (user) => {
    if (user._id === currentUser._id) return;
    
    setCurrentChat({
      type: 'private',
      id: user._id,
      name: user.username
    });
  };

  const handleGlobalChatClick = () => {
    setCurrentChat({
      type: 'global',
      id: 'global',
      name: 'Global Chat'
    });
  };

  return (
    <div className="sidebar h-full flex flex-col">
      <div className="card-header">
        <h2 className="text-xl font-bold text-gray-900">Chat Rooms</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {/* Global Chat */}
        <div 
          className={`user-item ${
            currentChat.type === 'global' ? 'active' : ''
          }`}
          onClick={handleGlobalChatClick}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="online-status online-status-online"></span>
              <span className="font-medium">Global Chat</span>
            </div>
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
              {onlineUsers.length} online
            </span>
          </div>
        </div>

        {/* Users List */}
        <div className="p-4 border-b">
          <h3 className="font-semibold text-gray-700 mb-2">Online Users</h3>
        </div>
        
        {users
          .filter(user => user._id !== currentUser._id)
          .map(user => (
            <div
              key={user._id}
              className={`user-item ${
                currentChat.type === 'private' && currentChat.id === user._id ? 'active' : ''
              }`}
              onClick={() => handleUserClick(user)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span 
                    className={`online-status ${
                      isUserOnline(user._id) ? 'online-status-online' : 'online-status-offline'
                    }`}
                  ></span>
                  <span className="font-medium">{user.username}</span>
                </div>
                {isUserOnline(user._id) && (
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                    Online
                  </span>
                )}
              </div>
            </div>
          ))}
      </div>

      {/* Current User Info */}
      <div className="card-footer">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <span className="online-status online-status-online"></span>
            <span className="font-medium">{currentUser.username}</span>
          </div>
          <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-full">
            You
          </span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;