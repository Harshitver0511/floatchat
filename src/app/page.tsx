// pages/index.tsx or app/page.tsx (depending on your Next.js version)
"use client";
import React, { useState, useRef, useEffect } from 'react';
import { Search, User, MessageCircle, Plus, Settings, Trash2 } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface ChatHistory {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  messages: Message[];
}

const FLUATCHAT = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([
    {
      id: '1',
      title: 'React Best Practices',
      lastMessage: 'What are the best practices for React development?',
      timestamp: new Date(Date.now() - 86400000),
      messages: []
    },
    {
      id: '2',
      title: 'Database Optimization',
      lastMessage: 'How can I optimize my SQL queries?',
      timestamp: new Date(Date.now() - 172800000),
      messages: []
    },
    {
      id: '3',
      title: 'Machine Learning Basics',
      lastMessage: 'Explain supervised vs unsupervised learning',
      timestamp: new Date(Date.now() - 259200000),
      messages: []
    }
  ]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const searchSuggestions = [
    "What is machine learning?",
    "Explain quantum computing",
    "How to build a React app?",
    "Best practices for web development",
    "What is artificial intelligence?",
    "How to optimize database performance?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateChatTitle = (firstMessage: string) => {
    const words = firstMessage.split(' ').slice(0, 4).join(' ');
    return words.length > 30 ? words.substring(0, 30) + '...' : words;
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      isUser: true,
      timestamp: new Date()
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputValue('');
    setShowSuggestions(false);
    setIsLoading(true);

    // If this is a new chat (no current chat ID), create a new chat entry
    if (!currentChatId && messages.length === 0) {
      const newChatId = Date.now().toString();
      const newChat: ChatHistory = {
        id: newChatId,
        title: generateChatTitle(text.trim()),
        lastMessage: text.trim(),
        timestamp: new Date(),
        messages: newMessages
      };
      setChatHistory(prev => [newChat, ...prev]);
      setCurrentChatId(newChatId);
    } else if (currentChatId) {
      // Update existing chat
      setChatHistory(prev => 
        prev.map(chat => 
          chat.id === currentChatId 
            ? { ...chat, messages: newMessages, lastMessage: text.trim(), timestamp: new Date() }
            : chat
        )
      );
    }

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: `Thank you for your question: "${text.trim()}". This is a simulated AI response. In a real implementation, this would connect to your AI service to provide intelligent answers based on the user's query.`,
        isUser: false,
        timestamp: new Date()
      };
      
      const updatedMessages = [...newMessages, aiResponse];
      setMessages(updatedMessages);
      setIsLoading(false);

      // Update chat history with AI response
      if (currentChatId) {
        setChatHistory(prev => 
          prev.map(chat => 
            chat.id === currentChatId 
              ? { ...chat, messages: updatedMessages, lastMessage: aiResponse.text }
              : chat
          )
        );
      }
    }, 1500);
  };

  const handleInputSubmit = (e: React.FormEvent | React.KeyboardEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
    setShowSuggestions(false);
    handleSendMessage(suggestion);
  };

  const handleNewChat = () => {
    setMessages([]);
    setCurrentChatId(null);
    setInputValue('');
    setShowSuggestions(false);
  };

  const handleChatSelect = (chat: ChatHistory) => {
    setMessages(chat.messages);
    setCurrentChatId(chat.id);
    setShowSuggestions(false);
  };

  const handleDeleteChat = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent chat selection when deleting
    setChatHistory(prev => prev.filter(chat => chat.id !== chatId));
    
    // If the deleted chat was the current one, start a new chat
    if (currentChatId === chatId) {
      handleNewChat();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Sidebar */}
      <div className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
        {/* New Chat Button */}
        <div className="p-4 border-b border-gray-700">
          <button 
            onClick={handleNewChat}
            className="w-full flex items-center justify-center space-x-2 p-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <Plus size={18} className="text-white" />
            <span className="text-sm font-medium text-white">New Chat</span>
          </button>
        </div>

        {/* History Section */}
        <div className="flex-1 p-4 overflow-y-auto">
          <h2 className="text-lg font-semibold text-white mb-4">History</h2>
          
          <div className="space-y-2">
            {chatHistory.map((chat) => (
              <div
                key={chat.id}
                onClick={() => handleChatSelect(chat)}
                className={`group p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors cursor-pointer border ${
                  currentChatId === chat.id ? 'border-blue-500 bg-gray-600' : 'border-gray-600'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1 min-w-0">
                    <MessageCircle size={16} className="text-blue-400 mt-1 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-white truncate">
                        {chat.title}
                      </h3>
                      <p className="text-xs text-gray-400 truncate mt-1">
                        {chat.lastMessage}
                      </p>
                      <span className="text-xs text-gray-500 mt-1 block">
                        {formatDate(chat.timestamp)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDeleteChat(chat.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-600 rounded transition-all ml-2 flex-shrink-0"
                  >
                    <Trash2 size={14} className="text-red-400 hover:text-white" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Profile Button */}
        <div className="p-4 border-t border-gray-700">
          <button className="w-full flex items-center space-x-3 p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors border border-gray-600">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <User size={18} className="text-white" />
            </div>
            <span className="text-sm font-medium text-white">Profile</span>
            <Settings size={16} className="text-gray-400 ml-auto" />
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header Bar */}
        <div className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">Welcome to FLOATCHAT</h1>
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center cursor-pointer hover:shadow-lg transition-shadow">
            <User size={20} className="text-white" />
          </div>
        </div>

        {/* Chat Content */}
        <div className="flex-1 flex flex-col bg-gray-900">
          {messages.length === 0 ? (
            /* Search Input Section - Centered when no messages */
            <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-6">
              <h2 className="text-2xl font-semibold text-white">Start a new conversation</h2>
              <div className="relative w-full max-w-2xl">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onFocus={() => setShowSuggestions(true)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleInputSubmit(e);
                      }
                    }}
                    placeholder="Ask Anything"
                    className="w-full text-white pl-12 pr-4 py-4 text-lg border border-gray-600 bg-gray-800 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-lg placeholder-gray-400"
                  />
                </div>

                {/* Search Suggestions Dropdown */}
                {showSuggestions && (
                  <div className="absolute top-full mt-2 w-full bg-gray-800 border border-gray-600 rounded-2xl shadow-xl z-10 max-h-80 overflow-y-auto">
                    <div className="p-2">
                      {searchSuggestions
                        .filter(suggestion => 
                          suggestion.toLowerCase().includes(inputValue.toLowerCase())
                        )
                        .map((suggestion, index) => (
                          <button
                            key={index}
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="w-full text-left px-4 py-3 hover:bg-gray-700 rounded-xl transition-colors text-white"
                          >
                            <div className="flex items-center space-x-3">
                              <Search size={16} className="text-gray-400" />
                              <span>{suggestion}</span>
                            </div>
                          </button>
                        ))
                      }
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Messages Section */
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs md:max-w-md lg:max-w-lg xl:max-w-xl px-4 py-3 rounded-2xl shadow-sm ${
                      message.isUser
                        ? 'bg-blue-600 text-white rounded-br-md'
                        : 'bg-gray-700 text-white rounded-bl-md'
                    }`}
                  >
                    <p className="text-sm md:text-base">{message.text}</p>
                    <span
                      className={`text-xs mt-2 block ${
                        message.isUser ? 'text-blue-200' : 'text-gray-400'
                      }`}
                    >
                      {formatTime(message.timestamp)}
                    </span>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-700 text-white px-4 py-3 rounded-2xl rounded-bl-md shadow-sm">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Input Section - Fixed at bottom when there are messages */}
          {messages.length > 0 && (
            <div className="border-t border-gray-700 p-6 bg-gray-800">
              <div className="relative max-w-4xl mx-auto">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleInputSubmit(e);
                      }
                    }}
                    placeholder="Ask Anything"
                    className="w-full text-white pl-12 pr-4 py-3 border border-gray-600 bg-gray-700 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-lg placeholder-gray-400"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FLUATCHAT;


// // Replace this simulation:
// setTimeout(() => {
//   const aiResponse: Message = {
//     id: (Date.now() + 1).toString(),
//     text: `Your AI response here...`,
//     isUser: false,
//     timestamp: new Date()
//   };
//   setMessages(prev => [...prev, aiResponse]);
//   setIsLoading(false);
// }, 1500);

// // With your actual API call:
// try {
//   const response = await fetch('/api/chat', {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ message: text.trim() })
//   });
//   const data = await response.json();
  
//   const aiResponse: Message = {
//     id: (Date.now() + 1).toString(),
//     text: data.response,
//     isUser: false,
//     timestamp: new Date()
//   };
//   setMessages(prev => [...prev, aiResponse]);
// } catch (error) {
//   console.error('Error:', error);
// } finally {
//   setIsLoading(false);
// }