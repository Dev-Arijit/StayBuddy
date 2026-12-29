import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import API from "../services/api";
import {
  X, Send, Sparkles, Loader2, Bot, User, RotateCcw,
  MapPin, IndianRupee, Home, Image,
} from "lucide-react";

const SUGGESTIONS = [
  "Show me all available rooms",
  "Rooms under ₹5,000",
  "Rooms with WiFi & AC",
  "PG near campus",
  "Best rooms for students",
];

function MiniPropertyCard({ property, onNavigate }) {
  const img = property.images && property.images.length > 0 ? property.images[0] : null;

  return (
    <div
      onClick={() => onNavigate("/property/" + property._id)}
      className="flex gap-3 p-2.5 rounded-xl border border-gray-100 bg-white hover:border-indigo-200 hover:shadow-sm transition-all cursor-pointer group"
    >
      {/* Thumbnail */}
      <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 shrink-0">
        {img ? (
          <img src={img} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Image className="w-6 h-6 text-gray-300" />
          </div>
        )}
      </div>
      {/* Info */}
      <div className="flex-1 min-w-0 py-0.5">
        <h4 className="text-[13px] font-semibold text-gray-800 truncate group-hover:text-indigo-600 transition-colors">
          {property.title}
        </h4>
        <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
          <MapPin className="w-3 h-3 shrink-0" />
          <span className="truncate">{property.location}</span>
        </p>
        <div className="flex items-center gap-3 mt-1.5">
          <span className="text-[12px] font-bold text-indigo-600 flex items-center gap-0.5">
            <IndianRupee className="w-3 h-3" />
            {Number(property.price).toLocaleString()}/mo
          </span>
          <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
            <Home className="w-3 h-3" />
            {property.capacity}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hey there! 👋 I'm **StayBuddy AI**, your accommodation assistant. Ask me anything about available rooms, prices, amenities, or help finding your perfect place!",
      properties: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleNavigate = (path) => {
    setIsOpen(false);
    navigate(path);
  };

  const sendMessage = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg || isTyping) return;

    const newMessages = [...messages, { role: "user", content: userMsg, properties: [] }];
    setMessages(newMessages);
    setInput("");
    setIsTyping(true);

    try {
      const res = await API.post("/ai/chat", {
        message: userMsg,
        history: newMessages.slice(1).map((m) => ({ role: m.role, content: m.content })),
      });

      if (res.data.success) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: res.data.data.reply,
            properties: res.data.data.properties || [],
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: res.data.message || "Sorry, I couldn't process that. Please try again!",
            properties: [],
          },
        ]);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || "Oops! Something went wrong connecting to the AI. Please try again in a moment.";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: errMsg, properties: [] },
      ]);
    }
    setIsTyping(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Chat cleared! 🔄 How can I help you find your perfect room?",
        properties: [],
      },
    ]);
  };

  // Render markdown-like bold and bullet text
  const renderContent = (text) => {
    if (!text) return null;
    // Split by lines for bullet support
    const lines = text.split("\n");
    return lines.map((line, li) => {
      const trimmed = line.trim();
      const isBullet = trimmed.startsWith("- ") || trimmed.startsWith("• ") || /^\d+\.\s/.test(trimmed);

      // Parse bold within the line
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      const rendered = parts.map((part, pi) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={pi} className="font-semibold">{part.slice(2, -2)}</strong>;
        }
        return <span key={pi}>{part}</span>;
      });

      if (isBullet) {
        return (
          <div key={li} className="flex gap-1.5 mt-0.5">
            <span className="text-indigo-400 shrink-0">•</span>
            <span>{rendered}</span>
          </div>
        );
      }

      return (
        <span key={li}>
          {rendered}
          {li < lines.length - 1 && <br />}
        </span>
      );
    });
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30 flex items-center justify-center hover:shadow-xl hover:shadow-indigo-500/40 transition-shadow"
            aria-label="Open AI Chat"
          >
            <Sparkles className="w-6 h-6" />
            <span className="absolute inset-0 rounded-full bg-indigo-400 animate-ping opacity-20" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel — Large */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-6 right-6 z-50 w-[480px] h-[680px] bg-white rounded-2xl shadow-2xl shadow-black/15 border border-gray-200/80 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-semibold text-[15px] tracking-tight">
                    StayBuddy AI
                  </h3>
                  <p className="text-white/60 text-[11px]">
                    Your smart accommodation assistant
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearChat}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                  title="Clear chat"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                  title="Close chat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 min-h-0">
              {messages.map((msg, index) => (
                <div key={index}>
                  <div
                    className={"flex gap-2.5 " + (msg.role === "user" ? "flex-row-reverse" : "flex-row")}
                  >
                    {/* Avatar */}
                    <div
                      className={"w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 " + (
                        msg.role === "user"
                          ? "bg-gray-100 text-gray-500"
                          : "bg-gradient-to-br from-indigo-100 to-violet-100 text-indigo-600"
                      )}
                    >
                      {msg.role === "user" ? (
                        <User className="w-3.5 h-3.5" />
                      ) : (
                        <Bot className="w-3.5 h-3.5" />
                      )}
                    </div>
                    {/* Bubble */}
                    <div
                      className={"max-w-[85%] px-3.5 py-2.5 text-[13px] leading-relaxed rounded-2xl " + (
                        msg.role === "user"
                          ? "bg-indigo-500 text-white rounded-br-md"
                          : "bg-gray-50 text-gray-700 rounded-bl-md border border-gray-100"
                      )}
                    >
                      {msg.role === "assistant"
                        ? renderContent(msg.content)
                        : msg.content}
                    </div>
                  </div>

                  {/* Property Cards */}
                  {msg.properties && msg.properties.length > 0 && (
                    <div className="ml-9 mt-2 space-y-2">
                      {msg.properties.map((prop) => (
                        <MiniPropertyCard
                          key={prop._id}
                          property={prop}
                          onNavigate={handleNavigate}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 text-indigo-600 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-gray-50 border border-gray-100 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions */}
            {messages.length <= 1 && (
              <div className="px-4 pb-3 flex flex-wrap gap-1.5 shrink-0">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="text-[11px] px-3 py-1.5 rounded-full border border-indigo-200/60 text-indigo-600 bg-indigo-50/50 hover:bg-indigo-100/70 hover:border-indigo-300 transition-all font-medium"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="px-4 py-3 border-t border-gray-100 flex items-center gap-2 shrink-0 bg-white"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about rooms, prices, amenities..."
                className="flex-1 text-sm bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300 placeholder:text-gray-400 transition-all"
                disabled={isTyping}
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center hover:shadow-md hover:shadow-indigo-500/25 disabled:opacity-40 disabled:shadow-none transition-all shrink-0"
              >
                {isTyping ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
