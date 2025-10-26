import React, { useState } from 'react';
import { useChat } from '../context/ChatContext';
import Sidebar from '../components/Sidebar';
import ChatHeader from '../components/ChatHeader';
import MessageList from '../components/MessageList';
import MessageInput from '../components/MessageInput';

const Chat = () => {
  const { loading, error } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="alert-error max-w-md">
          <p className="font-semibold">Error</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container flex h-screen">
      {/* Sidebar for desktop */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar toggle */}
      <div className="md:hidden">
        {sidebarOpen && (
          <div className="fixed inset-0 z-10">
            <div 
              className="absolute inset-0 bg-black bg-opacity-50"
              onClick={() => setSidebarOpen(false)}
            ></div>
            <div className="relative z-20 w-80 h-full">
              <Sidebar />
            </div>
          </div>
        )}
      </div>

      {/* Main chat area */}
      <div className="chat-main flex-1 flex flex-col">
        <ChatHeader />
        
        {/* Mobile menu button */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="md:hidden absolute top-4 left-4 z-20 btn btn-secondary"
        >
          ☰
        </button>

        <MessageList />
        <MessageInput />
      </div>
    </div>
  );
};

export default Chat;