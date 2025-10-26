import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';

const MessageInput = () => {
  const { 
    sendMessage, 
    sendPrivateMessage, 
    currentChat,
    startTyping,
    stopTyping,
    isConnected 
  } = useChat();
  
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!message.trim() || !isConnected) return;

    if (currentChat.type === 'global') {
      sendMessage(message.trim());
    } else {
      sendPrivateMessage(message.trim(), currentChat.id);
    }
    
    setMessage('');
    handleStopTyping();
  };

  const handleInputChange = (e) => {
    setMessage(e.target.value);
    
    if (!isTyping) {
      setIsTyping(true);
      if (currentChat.type === 'global') {
        startTyping();
      } else {
        startTyping(currentChat.id);
      }
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      handleStopTyping();
    }, 1000);
  };

  const handleStopTyping = () => {
    if (isTyping) {
      setIsTyping(false);
      if (currentChat.type === 'global') {
        stopTyping();
      } else {
        stopTyping(currentChat.id);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      handleStopTyping();
    };
  }, []);

  return (
    <div className="card-footer">
      <form onSubmit={handleSubmit} className="flex space-x-4">
        <input
          type="text"
          value={message}
          onChange={handleInputChange}
          placeholder={
            !isConnected 
              ? "Connecting..." 
              : `Message ${currentChat.name}...`
          }
          disabled={!isConnected}
          className="form-input flex-1"
          maxLength="1000"
        />
        <button
          type="submit"
          disabled={!message.trim() || !isConnected}
          className="btn btn-primary whitespace-nowrap"
        >
          Send
        </button>
      </form>
      
      {!isConnected && (
        <div className="mt-2 text-center">
          <div className="alert-warning text-sm">
            <div className="loading-spinner inline-block mr-2"></div>
            Connecting to server...
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageInput;