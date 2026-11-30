import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { IoChatbubblesOutline, IoClose, IoSend, IoAddOutline } from 'react-icons/io5';
import { FaRobot } from 'react-icons/fa';

const API_BASE = 'https://graduation-project-saif.runasp.net/api';
const IMAGE_BASE = 'https://graduation-project-saif.runasp.net';
const STORAGE_CONV_KEY = 'electron_chat_convId';
const STORAGE_SESSION_KEY = 'electron_chat_sessionId';
const STORAGE_MESSAGES_KEY = 'electron_chat_messages';
const STORAGE_POSITION_KEY = 'electron_chat_launcher_position';
const MAX_STORED_MESSAGES = 100;
const LAUNCHER_SIZE = 56;
const EDGE_MARGIN = 16;

const generateSessionId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

const clampPosition = (position) => {
  if (typeof window === 'undefined') return { x: 0, y: 0 };

  const maxX = Math.max(EDGE_MARGIN, window.innerWidth - LAUNCHER_SIZE - EDGE_MARGIN);
  const maxY = Math.max(EDGE_MARGIN, window.innerHeight - LAUNCHER_SIZE - EDGE_MARGIN);

  return {
    x: Math.min(Math.max(position.x, EDGE_MARGIN), maxX),
    y: Math.min(Math.max(position.y, EDGE_MARGIN), maxY),
  };
};

const snapPosition = (position) => {
  const clamped = clampPosition(position);
  const onLeft = clamped.x < window.innerWidth / 2;

  return clampPosition({
    x: onLeft ? EDGE_MARGIN : window.innerWidth - LAUNCHER_SIZE - EDGE_MARGIN,
    y: clamped.y,
  });
};

const loadPosition = () => {
  try {
    const stored = localStorage.getItem(STORAGE_POSITION_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) {
        return clampPosition({ x: parsed.x, y: parsed.y });
      }
    }
  } catch {
    return typeof window === 'undefined'
      ? { x: 0, y: 0 }
      : clampPosition({
          x: window.innerWidth - LAUNCHER_SIZE - EDGE_MARGIN,
          y: window.innerHeight - LAUNCHER_SIZE - 32,
        });
  }

  if (typeof window === 'undefined') return { x: 0, y: 0 };

  return clampPosition({
    x: window.innerWidth - LAUNCHER_SIZE - EDGE_MARGIN,
    y: window.innerHeight - LAUNCHER_SIZE - 32,
  });
};

const TypingIndicator = () => (
  <div className="flex w-fit items-center gap-1 rounded-2xl rounded-tl-none bg-gray-100 px-4 py-3">
    {[0, 1, 2].map((index) => (
      <Motion.div
        key={index}
        className="h-2 w-2 rounded-full bg-gray-400"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 0.6, repeat: Infinity, delay: index * 0.2 }}
      />
    ))}
  </div>
);

const formatPrice = (value) => Number(value || 0).toLocaleString('ar-SA', { maximumFractionDigits: 2 });

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const imageSrc = product.imageUrl?.startsWith('http')
    ? product.imageUrl
    : `${IMAGE_BASE}${product.imageUrl || ''}`;

  return (
    <button
      type="button"
      onClick={() => navigate(`/product/${product.slug || product.id}`)}
      className="w-36 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-white text-start shadow-sm transition-shadow hover:shadow-md"
    >
      <img
        src={imageSrc || '/placeholder.png'}
        alt={product.name}
        className="h-24 w-full object-cover"
        onError={(event) => {
          event.currentTarget.src = '/placeholder.png';
        }}
      />
      <div className="p-2">
        <p className="line-clamp-2 text-xs font-semibold leading-tight text-gray-800">{product.name}</p>
        <div className="mt-1">
          {product.discountedPrice ? (
            <>
              <span className="block text-xs text-gray-400 line-through">{formatPrice(product.price)} ر.س</span>
              <span className="text-xs font-bold text-primary-500">{formatPrice(product.discountedPrice)} ر.س</span>
            </>
          ) : (
            <span className="text-xs font-bold text-primary-500">{formatPrice(product.price)} ر.س</span>
          )}
        </div>
        {product.stockQuantity <= 0 && (
          <span className="text-[10px] font-medium text-red-500">غير متوفر</span>
        )}
      </div>
    </button>
  );
};

const ChatMessage = ({ message, onQuickReply }) => {
  const isBot = message.sender === 'bot';
  const isArabic = message.language !== 'en';

  return (
    <Motion.div
      className={`flex flex-col gap-2 ${isBot ? 'items-start' : 'items-end'}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div
        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isBot
            ? 'rounded-tl-none bg-gray-100 text-gray-800'
            : 'rounded-tr-none bg-primary-500 text-white'
        }`}
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        {message.text}
      </div>

      {message.products?.length > 0 && (
        <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
          {message.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {message.quickReplies?.length > 0 && (
        <div className="flex max-w-[95%] flex-wrap gap-1.5">
          {message.quickReplies.map((reply, index) => (
            <button
              key={`${reply.text}-${index}`}
              type="button"
              onClick={() => onQuickReply(reply.text)}
              className="rounded-full border border-primary-500 px-3 py-1.5 text-xs text-primary-500 transition-colors hover:bg-primary-500 hover:text-white"
            >
              {reply.text}
            </button>
          ))}
        </div>
      )}
    </Motion.div>
  );
};

const WELCOME = {
  id: 'welcome',
  text: 'مرحباً بك في الكترون!\nكيف يمكنني مساعدتك اليوم؟',
  sender: 'bot',
  language: 'ar',
  quickReplies: [
    { text: 'تصفح المنتجات', intent: 'products' },
    { text: 'هل فيه منتجات عليها خصم؟', intent: 'offers' },
    { text: 'الأكثر مبيعاً', intent: 'bestselling' },
    { text: 'كيف أتتبع طلبي؟', intent: 'order_status' },
    { text: 'طرق الدفع والشحن', intent: 'shipping' },
    { text: 'مساعدة', intent: 'help' },
  ],
};

const loadMessages = () => {
  try {
    const stored = localStorage.getItem(STORAGE_MESSAGES_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {
    return [WELCOME];
  }

  return [WELCOME];
};

const ChatBotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 640);
  const [position, setPosition] = useState(loadPosition);
  const [conversationId, setConversationId] = useState(
    () => localStorage.getItem(STORAGE_CONV_KEY) || null
  );

  const sessionId = useRef(
    localStorage.getItem(STORAGE_SESSION_KEY) ||
      (() => {
        const id = generateSessionId();
        localStorage.setItem(STORAGE_SESSION_KEY, id);
        return id;
      })()
  );
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0, moved: false });
  const suppressClickRef = useRef(false);

  const { token } = useSelector((state) => state.auth);

  const side = position.x < window.innerWidth / 2 ? 'left' : 'right';

  const persistPosition = useCallback((next) => {
    try {
      localStorage.setItem(STORAGE_POSITION_KEY, JSON.stringify(next));
    } catch {
      return;
    }
  }, []);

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
      localStorage.setItem(
        STORAGE_MESSAGES_KEY,
        JSON.stringify(messages.slice(-MAX_STORED_MESSAGES))
      );
    } catch {
      return;
    }
  }, [messages]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
      setPosition((previous) => snapPosition(previous));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePointerDown = (event) => {
    if (event.button !== 0) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      originX: position.x,
      originY: position.y,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag.active) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;

    if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
      drag.moved = true;
    }

    setPosition(clampPosition({ x: drag.originX + deltaX, y: drag.originY + deltaY }));
  };

  const handlePointerEnd = (event) => {
    const drag = dragRef.current;
    if (!drag.active) return;

    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    drag.active = false;
    setIsDragging(false);
    suppressClickRef.current = drag.moved;

    setPosition((previous) => {
      const next = snapPosition(previous);
      persistPosition(next);
      return next;
    });
  };

  const handleLauncherClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    setIsOpen((open) => !open);
  };

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = text.trim();
      if (!trimmed || isTyping) return;

      setMessages((previous) => [
        ...previous,
        {
          id: `${Date.now()}-user`,
          text: trimmed,
          sender: 'user',
        },
      ]);
      setInput('');
      setIsTyping(true);

      try {
        const response = await fetch(`${API_BASE}/Chatbot/SendMessage`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            message: trimmed,
            sessionId: sessionId.current,
            conversationId: conversationId ? Number(conversationId) : null,
          }),
        });

        const json = await response.json();
        const data = json?.data;
        if (!data) throw new Error('empty response');

        if (data.conversationId) {
          const id = String(data.conversationId);
          setConversationId(id);
          localStorage.setItem(STORAGE_CONV_KEY, id);
        }

        setMessages((previous) => [
          ...previous,
          {
            id: `${Date.now()}-bot`,
            text: data.message,
            sender: 'bot',
            language: data.language,
            products: data.products,
            quickReplies: data.quickReplies,
          },
        ]);
      } catch {
        setMessages((previous) => [
          ...previous,
          {
            id: `${Date.now()}-error`,
            text: 'عذراً، حدث خطأ. يرجى المحاولة مرة أخرى.',
            sender: 'bot',
            language: 'ar',
          },
        ]);
      } finally {
        setIsTyping(false);
      }
    },
    [conversationId, isTyping, token]
  );

  const clearChat = () => {
    setMessages([WELCOME]);
    setConversationId(null);
    localStorage.removeItem(STORAGE_CONV_KEY);
    localStorage.removeItem(STORAGE_MESSAGES_KEY);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage(input);
    }
  };

  const panelStyle = isMobile
    ? { inset: 8 }
    : {
        left: side === 'left' ? 16 : undefined,
        right: side === 'right' ? 16 : undefined,
        bottom: 88,
        transformOrigin: side === 'left' ? 'bottom left' : 'bottom right',
      };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <Motion.div
            dir="rtl"
            className={`fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl ${
              isMobile ? 'h-auto' : 'h-120 w-87.5'
            }`}
            style={panelStyle}
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            <div className="flex shrink-0 items-center justify-between bg-primary-500 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                  <FaRobot className="text-lg text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold leading-tight text-white">مساعد الكترون</p>
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-300" />
                    <p className="text-xs text-blue-100">متصل الآن</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={clearChat}
                  className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="محادثة جديدة"
                  title="محادثة جديدة"
                >
                  <IoAddOutline size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="إغلاق المحادثة"
                >
                  <IoClose size={22} />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50/40 px-4 py-3">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} onQuickReply={sendMessage} />
              ))}
              {isTyping && (
                <Motion.div
                  className="flex items-start"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <TypingIndicator />
                </Motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="shrink-0 border-t border-gray-100 bg-white px-3 py-3">
              <div className="flex items-center gap-2 rounded-xl bg-gray-100 px-3 py-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="اكتب رسالتك..."
                  className="flex-1 bg-transparent text-right text-sm text-gray-700 outline-none placeholder:text-gray-400"
                  dir="auto"
                  disabled={isTyping}
                />
                <button
                  type="button"
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isTyping}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-500 text-white transition-colors hover:bg-primary-600 disabled:opacity-40"
                  aria-label="إرسال الرسالة"
                >
                  <IoSend size={14} />
                </button>
              </div>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>

      <Motion.button
        type="button"
        onClick={handleLauncherClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`fixed z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary-500 text-white shadow-xl ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ left: position.x, top: position.y, touchAction: 'none' }}
        whileHover={isDragging ? {} : { scale: 1.08 }}
        whileTap={isDragging ? {} : { scale: 0.92 }}
        animate={isOpen || isDragging ? {} : { scale: [1, 1.06, 1] }}
        transition={isOpen || isDragging ? {} : { duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        aria-label={isOpen ? 'إغلاق المساعد' : 'فتح المساعد'}
      >
        {!isOpen && !isDragging && (
          <Motion.span
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-primary-300"
            animate={{ scale: [1, 1.45], opacity: [0.7, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <Motion.span
              key="close"
              className="pointer-events-none"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <IoClose size={24} />
            </Motion.span>
          ) : (
            <Motion.span
              key="chat"
              className="pointer-events-none"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <IoChatbubblesOutline size={24} />
            </Motion.span>
          )}
        </AnimatePresence>
      </Motion.button>
    </>
  );
};

export default ChatBotWidget;
