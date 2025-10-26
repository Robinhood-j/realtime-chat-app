import React, { useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';

const MessageList = () => {
  const { 
    messages, 
    privateMessages, 
    currentChat, 
    typingUsers,
    user: currentUser,
    reactToMessage 
  } = useChat();
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, privateMessages, currentChat, typingUsers]);

  const getCurrentMessages = () => {
    if (currentChat.type === 'global') {
      return messages;
    } else {
      return privateMessages[currentChat.id] || [];
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const handleReaction = (messageId, reaction) => {
    reactToMessage(messageId, reaction);
  };

  const currentMessages = getCurrentMessages();

  return (
    <div className="messages-container">
      {currentMessages.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          <p>No messages yet. Start the conversation!</p>
        </div>
      ) : (
        currentMessages.map((message) => (
          <div
            key={message._id}
            className={`message fade-in ${
              message.sender._id === currentUser._id ? 'message-own' : 'message-other'
            }`}
          >
            {message.sender._id !== currentUser._id && (
              <div className="message-sender">
                {message.sender.username}
              </div>
            )}
            
            <div className="message-content">
              {message.content}
            </div>

            {/* Message Reactions */}
            {message.reactions && message.reactions.length > 0 && (
              <div className="mt-2 flex flex-wrap">
                {message.reactions.map((reaction, index) => (
                  <span
                    key={index}
                    className={`reaction ${
                      reaction.user._id === currentUser._id ? 'reaction-own' : ''
                    }`}
                  >
                    {getReactionEmoji(reaction.reaction)} {reaction.user.username}
                  </span>
                ))}
              </div>
            )}

            <div className="message-time">
              {formatTime(message.createdAt)}
              
              {/* Reaction Buttons */}
              <div className="mt-1 space-x-1">
                {['like', 'love', 'laugh'].map(reaction => (
                  <button
                    key={reaction}
                    onClick={() => handleReaction(message._id, reaction)}
                    className="text-xs bg-white hover:bg-gray-100 border border-gray-300 rounded px-2 py-1"
                  >
                    {getReactionEmoji(reaction)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))
      )}

      {/* Typing Indicators */}
      {typingUsers
        .filter(typingUser => 
          currentChat.type === 'global' || 
          (currentChat.type === 'private' && typingUser.userId === currentChat.id)
        )
        .map(typingUser => (
          <div key={typingUser.userId} className="typing-indicator">
            {typingUser.username} is typing...
          </div>
        ))}

      <div ref={messagesEndRef} />
    </div>
  );
};

// Helper function to get reaction emojis
const getReactionEmoji = (reaction) => {
  const emojis = {
    like: '👍',
    love: '❤️',
    laugh: '😂',
    wow: '😮',
    sad: '😢',
    angry: '😠'
  };
  return emojis[reaction] || '👍';
};

export default MessageList;