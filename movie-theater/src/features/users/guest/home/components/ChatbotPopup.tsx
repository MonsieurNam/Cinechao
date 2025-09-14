// src/pages/Home/components/ChatbotPopup.tsx

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMessageSquare, FiX, FiSend, FiFilm, FiStar } from 'react-icons/fi';
import { chatbotApi } from '@/services/chatbot';
import ReactMarkdown from 'react-markdown';

// Định nghĩa kiểu cho một tin nhắn trong cuộc trò chuyện
interface Message {
  sender: 'user' | 'bot';
  text: string;
  timestamp?: Date;
}

// Suggested quick actions for movie theater
const quickActions = [
  { text: "Movie now showing", icon: "🎬" },
  { text: "GENRES", icon: "🎞️" },
  { text: "Food Drink", icon: "🍿" },
  { text: "Promotions", icon: "🎁" }
];

// Thinking messages for better UX
const thinkingMessages = [
  "I'm thinking"
];

export const ChatbotPopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      sender: 'bot', 
      text: 'Welcome to CineChao! 🎬 I can help you explore movies, showtimes, ticket prices, and more. How can I assist you today?',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [thinkingMessage, setThinkingMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Tự động cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleToggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleQuickAction = async (actionText: string) => {
    if (isLoading) return;

    const userMessage: Message = { 
      sender: 'user', 
      text: actionText,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setShowQuickActions(false);
    setIsLoading(true);

    // Show thinking message with random selection
    const randomThinkingMessage = thinkingMessages[Math.floor(Math.random() * thinkingMessages.length)];
    setThinkingMessage(randomThinkingMessage);

    // Simulate thinking time (1.5 seconds)
    await new Promise(resolve => setTimeout(resolve, 1250));

    try {
      const response = await chatbotApi.ask(actionText);
      if (response.success && response.answer) {
        const botMessage: Message = { 
          sender: 'bot', 
          text: response.answer.message,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        const errorMessage: Message = { 
          sender: 'bot', 
          text: 'Xin lỗi, tôi không thể xử lý yêu cầu này. Bạn có thể thử lại hoặc liên hệ với nhân viên của chúng tôi.',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error: any) {
      const errorMessage: Message = { 
        sender: 'bot', 
        text: `Đã có lỗi xảy ra: ${error.message}. Vui lòng thử lại sau.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setThinkingMessage('');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = { 
      sender: 'user', 
      text: inputValue,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    const messageToSend = inputValue;
    setInputValue('');
    setIsLoading(true);
    setShowQuickActions(false);

    // Show thinking message with random selection
    const randomThinkingMessage = thinkingMessages[Math.floor(Math.random() * thinkingMessages.length)];
    setThinkingMessage(randomThinkingMessage);

    // Simulate thinking time (1.5 seconds)
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const response = await chatbotApi.ask(messageToSend);
      if (response.success && response.answer) {
        const botMessage: Message = { 
          sender: 'bot', 
          text: response.answer.message,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        const errorMessage: Message = { 
          sender: 'bot', 
          text: 'Xin lỗi, tôi không thể xử lý yêu cầu này. Bạn có thể thử lại hoặc liên hệ với nhân viên của chúng tôi.',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error: any) {
      const errorMessage: Message = { 
        sender: 'bot', 
        text: `Đã có lỗi xảy ra: ${error.message}. Vui lòng thử lại sau.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setThinkingMessage('');
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('vi-VN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <>
      {/* Nút bấm để mở/đóng chat với hiệu ứng glow */}
      <div className="fixed bottom-6 right-6 z-50">
        <motion.div
          className="relative"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {/* Glow effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-red-500 rounded-full blur-lg opacity-30 animate-pulse"></div>
          
          <motion.button
            onClick={handleToggleChat}
            className="relative bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-full p-4 shadow-2xl hover:from-orange-600 hover:to-red-700 focus:outline-none focus:ring-4 focus:ring-orange-500/50 transition-all duration-300"
            aria-label="Toggle Chat"
          >
            <AnimatePresence mode="wait">
              {isOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <FiX size={24} />
                </motion.div>
              ) : (
                <motion.div
                  key="open"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center justify-center"
                >
                  <FiMessageSquare size={24} />
                  {/* Notification dot */}
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-bounce"></div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </motion.div>
      </div>

      {/* Cửa sổ Chat với thiết kế cinema */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed bottom-24 right-6 w-[380px] h-[550px] bg-white dark:bg-gray-900 rounded-3xl shadow-2xl flex flex-col border-2 border-orange-500/30 z-50 overflow-hidden backdrop-blur-sm"
          >
            {/* Header với gradient cinema theme */}
            <div className="relative p-5 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white">
              {/* Cinema pattern overlay */}
              <div className="absolute inset-0 opacity-10">
                <div className="flex items-center justify-center h-full">
                  <FiFilm size={120} />
                </div>
              </div>
              
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 rounded-full p-2">
                    <FiFilm size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">CineChao Assistant</h3>
                    <p className="text-xs opacity-90">Hỗ trợ 24/7</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Vùng hiển thị tin nhắn với background pattern */}
            <div className="flex-1 p-4 overflow-y-auto bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 relative">
              {/* Cinema seats pattern background */}
              <div className="absolute inset-0 opacity-5 dark:opacity-10">
                <div className="grid grid-cols-8 gap-1 p-4">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <div key={i} className="w-3 h-3 bg-orange-500 rounded-t-full"></div>
                  ))}
                </div>
              </div>

              <div className="relative z-10">
                {messages.map((msg, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className={`flex mb-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] ${msg.sender === 'user' ? 'order-2' : 'order-1'}`}>
                      <div
                        className={`rounded-2xl px-4 py-3 shadow-md ${
                          msg.sender === 'user'
                            ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white ml-4'
                            : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 mr-4'
                        }`}
                      >
                        <ReactMarkdown
                          components={{
                            p: ({ children }) => (
                              <p className="text-sm leading-relaxed whitespace-pre-wrap">{children}</p>
                            ),
                            strong: ({ children }) => (
                              <strong className="font-semibold text-gray-800 dark:text-white">{children}</strong>
                            ),
                            // xử lý dòng độc lập cũng xuống dòng
                            span: ({ children }) => (
                              <span className="whitespace-pre-wrap">{children}</span>
                            )
                          }}
                        >
                          {msg.text}
                        </ReactMarkdown>

                        {msg.timestamp && (
                          <p className={`text-xs mt-1 ${
                            msg.sender === 'user' 
                              ? 'text-orange-100' 
                              : 'text-gray-500 dark:text-gray-400'
                          }`}>
                            {formatTime(msg.timestamp)}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* Quick Actions */}
                {showQuickActions && messages.length === 1 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.5 }}
                    className="mb-4"
                  >
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 text-center">
                      Or choose a quick option:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {quickActions.map((action, index) => (
                        <motion.button
                          key={index}
                          onClick={() => handleQuickAction(action.text)}
                          disabled={isLoading}
                          className="bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 hover:from-orange-200 hover:to-red-200 dark:hover:from-orange-800/40 dark:hover:to-red-800/40 text-gray-700 dark:text-gray-300 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 border border-orange-200 dark:border-orange-800/50 disabled:opacity-50 disabled:cursor-not-allowed"
                          whileHover={{ scale: isLoading ? 1 : 1.02 }}
                          whileTap={{ scale: isLoading ? 1 : 0.98 }}
                        >
                          <span className="mr-1">{action.icon}</span>
                          {action.text}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-start mb-4"
                  >
                    <div className="bg-white dark:bg-gray-800 rounded-2xl px-4 py-3 shadow-md border border-gray-200 dark:border-gray-700 mr-4">
                      <div className="flex items-center space-x-3">
                        <div className="flex space-x-1">
                          <motion.div
                            className="w-2 h-2 bg-orange-400 rounded-full"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                          />
                          <motion.div
                            className="w-2 h-2 bg-orange-400 rounded-full"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                          />
                          <motion.div
                            className="w-2 h-2 bg-orange-400 rounded-full"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                          />
                        </div>
                        <motion.span 
                          key={thinkingMessage}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-xs text-gray-500 dark:text-gray-400"
                        >
                          {thinkingMessage || "Đang soạn câu trả lời..."}
                        </motion.span>
                      </div>
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Vùng nhập tin nhắn với thiết kế enhanced */}
            <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
              <form onSubmit={handleSendMessage} className="flex items-end space-x-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask about movies, showtimes, promotions, etc."
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 border border-gray-200 dark:border-gray-700 text-sm transition-all duration-200 pr-12"
                    disabled={isLoading}
                  />
                  {inputValue.trim() && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                    >
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    </motion.div>
                  )}
                </div>
                <motion.button
                  type="submit"
                  className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl p-3 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed hover:from-orange-600 hover:to-red-600 transition-all duration-200 shadow-lg"
                  disabled={isLoading || !inputValue.trim()}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label="Send Message"
                >
                  <FiSend size={18} />
                </motion.button>
              </form>
              
              {/* Footer branding */}
              <div className="flex items-center justify-center mt-2">
                <p className="text-xs text-gray-400 dark:text-gray-600">
                  Powered by CineChao AI ✨
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};