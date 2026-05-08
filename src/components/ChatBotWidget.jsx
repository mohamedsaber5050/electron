import { useEffect, useRef, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { IoChatbubblesOutline, IoClose, IoSend, IoAddOutline } from 'react-icons/io5';
import { FaRobot } from 'react-icons/fa';

const API_BASE = 'https://graduation-project-saif.runasp.net/api';
const IMAGE_BASE = 'https://graduation-project-saif.runasp.net';
const STORAGE_CONV_KEY = 'electron_chat_convId';
const STORAGE_SESSION_KEY = 'electron_chat_sessionId';
const STORAGE_MESSAGES_KEY = 'electron_chat_messages';
const MAX_STORED_MESSAGES = 100;

const generateSessionId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

const TypingIndicator = () => (
  <div className="flex items-center gap-1 px-4 py-3 bg-gray-100 rounded-2xl rounded-tl-none w-fit">
    {[0, 1, 2].map(i => (
      <motion.div
        key={i}
        className="w-2 h-2 bg-gray-400 rounded-full"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
      />
    ))}
  </div>
);

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const imgSrc = product.imageUrl?.startsWith('http')
    ? product.imageUrl
    : `${IMAGE_BASE}${product.imageUrl}`;

  return (
    <div
      className="shrink-0 w-36 cursor-pointer rounded-xl border border-gray-100 bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow"
      onClick={() => navigate(`/product/${product.slug || product.id}`)}
    >
      <img
        src={imgSrc || '/placeholder.png'}
        alt={product.name}
        className="w-full h-24 object-cover"
        onError={e => { e.target.src = '/placeholder.png'; }}
      />
      <div className="p-2">
        <p className="text-xs font-semibold text-gray-800 line-clamp-2 leading-tight">{product.name}</p>
        <div className="mt-1">
          {product.discountedPrice ? (
            <>
              <span className="text-xs text-gray-400 line-through block">{product.price} ر.س</span>
              <span className="text-xs font-bold text-primary-500">{product.discountedPrice} ر.س</span>
            </>
          ) : (
            <span className="text-xs font-bold text-primary-500">{product.price} ر.س</span>
          )}
        </div>
        {product.stockQuantity <= 0 && (
          <span className="text-[10px] text-red-500 font-medium">غير متوفر</span>
        )}
      </div>
    </div>
  );
};

const ChatMessage = ({ msg, onQuickReply }) => {
  const isBot = msg.sender === 'bot';
  const isRTL = msg.language === 'ar';

  return (
    <motion.div
      className={`flex flex-col gap-2 ${isBot ? 'items-start' : 'items-end'}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div
        className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap wrap-break-word ${
          isBot
            ? 'bg-gray-100 text-gray-800 rounded-tl-none'
            : 'bg-primary-500 text-white rounded-tr-none'
        }`}
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        {msg.text}
      </div>

      {msg.products && msg.products.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
          {msg.products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      {msg.quickReplies && msg.quickReplies.length > 0 && (
        <div className="flex flex-wrap gap-1.5 max-w-[90%]">
          {msg.quickReplies.map((qr, i) => (
            <button
              key={i}
              onClick={() => onQuickReply(qr.text)}
              className="text-xs px-3 py-1.5 rounded-full border border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-white transition-colors"
            >
              {qr.text}
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
};

const WELCOME = {
  id: 'welcome',
  text: 'مرحباً بك في الكترون! 👋\nكيف يمكنني مساعدتك اليوم؟',
  sender: 'bot',
  language: 'ar',
  quickReplies: [
    { text: '🛍️ تصفح المنتجات', intent: 'products' },
    { text: '🔥 العروض الخاصة', intent: 'offers' },
    { text: '🏆 الأكثر مبيعاً', intent: 'bestselling' },
  ],
};

const loadMessages = () => {
  try {
    const stored = localStorage.getItem(STORAGE_MESSAGES_KEY);
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return [WELCOME];
};

const ChatBotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState(
    () => localStorage.getItem(STORAGE_CONV_KEY) || null
  );
  const sessionId = useRef(
    localStorage.getItem(STORAGE_SESSION_KEY) || (() => {
      const id = generateSessionId();
      localStorage.setItem(STORAGE_SESSION_KEY, id);
      return id;
    })()
  );

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const { token } = useSelector(state => state.auth);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isTyping, isOpen, scrollToBottom]);

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen]);

  useEffect(() => {
    try {
      const toStore = messages.slice(-MAX_STORED_MESSAGES);
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(toStore));
    } catch { /* storage full — skip */ }
  }, [messages]);

  const sendMessage = useCallback(async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      text: trimmed,
      sender: 'user',
    }]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch(`${API_BASE}/Chatbot/SendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message: trimmed,
          sessionId: sessionId.current,
          conversationId: conversationId ? parseInt(conversationId) : null,
        }),
      });

      const json = await res.json();
      const botData = json?.data;

      if (!botData) throw new Error('empty response');

      if (botData.conversationId && !conversationId) {
        const id = botData.conversationId.toString();
        setConversationId(id);
        localStorage.setItem(STORAGE_CONV_KEY, id);
      }

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: botData.message,
        sender: 'bot',
        language: botData.language,
        products: botData.products,
        quickReplies: botData.quickReplies,
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: 'عذراً، حدث خطأ. يرجى المحاولة مرة أخرى.',
        sender: 'bot',
        language: 'ar',
      }]);
    } finally {
      setIsTyping(false);
    }
  }, [conversationId, isTyping, token]);

  const clearChat = useCallback(() => {
    setMessages([WELCOME]);
    setConversationId(null);
    localStorage.removeItem(STORAGE_CONV_KEY);
    localStorage.removeItem(STORAGE_MESSAGES_KEY);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3" dir="ltr">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="w-87.5 h-120 bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-100"
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            style={{ transformOrigin: 'bottom right' }}
          >
            {/* Header */}
            <div className="bg-primary-500 px-4 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                  <FaRobot className="text-white text-lg" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm leading-tight">مساعد الكترون</p>
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-300" />
                    <p className="text-blue-100 text-xs">متصل الآن</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearChat}
                  className="text-white/80 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
                  aria-label="New chat"
                  title="محادثة جديدة"
                >
                  <IoAddOutline size={20} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/80 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
                  aria-label="Close chat"
                >
                  <IoClose size={22} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50/40">
              {messages.map(msg => (
                <ChatMessage key={msg.id} msg={msg} onQuickReply={sendMessage} />
              ))}
              {isTyping && (
                <motion.div
                  className="flex items-start"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <TypingIndicator />
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-3 py-3 border-t border-gray-100 bg-white shrink-0">
              <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="اكتب رسالتك..."
                  className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none text-right"
                  dir="auto"
                  disabled={isTyping}
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isTyping}
                  className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center text-white disabled:opacity-40 hover:bg-primary-600 transition-colors shrink-0"
                  aria-label="Send message"
                >
                  <IoSend size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger button */}
      <motion.button
        onClick={() => setIsOpen(o => !o)}
        className="w-14 h-14 bg-primary-500 rounded-full flex items-center justify-center text-white shadow-xl"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        animate={isOpen ? {} : { scale: [1, 1.06, 1] }}
        transition={isOpen ? {} : { duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        aria-label={isOpen ? 'Close chatbot' : 'Open chatbot'}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <IoClose size={24} />
            </motion.span>
          ) : (
            <motion.span
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <IoChatbubblesOutline size={24} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
};

export default ChatBotWidget;
