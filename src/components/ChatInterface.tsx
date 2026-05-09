import { useState, useRef, useEffect } from "react";
import { Send, Trash2, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Message } from "../types";
import { MessageItem } from "./MessageItem";
import { chatWithGemini } from "../lib/gemini";

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content: "Hi! I'm your AI assistant. How can I help you today?",
  timestamp: Date.now(),
};

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await chatWithGemini(
        [...messages, userMessage].map((m) => ({
          role: m.role,
          content: m.content,
        }))
      );

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([WELCOME_MESSAGE]);
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-800 font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-slate-400 flex flex-col hidden md:flex">
        <div className="p-4 border-b border-slate-800">
          <button 
            onClick={clearChat}
            className="w-full flex items-center justify-center gap-2 py-2 px-4 border border-slate-700 rounded-lg text-white hover:bg-slate-800 transition-colors"
          >
            <span className="text-xl">+</span> New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Recent Conversations</div>
            <div className="space-y-1">
              <div className="px-3 py-2 bg-slate-800 text-white rounded-md text-sm cursor-pointer border-l-2 border-orange-500">
                Help with Assignment
              </div>
              <div className="px-3 py-2 hover:bg-slate-800 hover:text-slate-200 rounded-md text-sm cursor-pointer transition-colors">
                Business Idea Brainstorm
              </div>
              <div className="px-3 py-2 hover:bg-slate-800 hover:text-slate-200 rounded-md text-sm cursor-pointer transition-colors">
                General Knowledge
              </div>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-[10px] text-white font-bold">JD</div>
            <div className="text-sm">
              <p className="font-semibold text-white">John Doe</p>
              <p className="text-[10px] text-slate-500">Student Account</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Container */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 md:px-8 shrink-0">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 text-slate-400 hover:text-slate-600">
              <Sparkles size={20} />
            </button>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-slate-900 tracking-tight">AI Assistant</span>
              <span className="px-2 py-0.5 bg-orange-100 text-orange-600 text-[10px] font-bold rounded uppercase tracking-wide">Pro</span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
            <span className="hidden sm:inline">GPT-4 Model</span>
            <div className="h-4 w-[1px] bg-slate-200 hidden sm:block"></div>
            <button onClick={clearChat} className="hover:text-red-500 transition-colors flex items-center gap-1">
              <Trash2 size={14} />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </header>

        {/* Message Area */}
        <section 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth bg-slate-50/30"
        >
          <div className="max-w-3xl mx-auto w-full">
            {messages.map((message) => (
              <MessageItem key={message.id} message={message} />
            ))}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4 max-w-3xl mx-auto w-full"
              >
                <div className="w-8 h-8 rounded bg-emerald-500 flex-shrink-0 flex items-center justify-center text-white">
                  <Loader2 size={14} className="animate-spin" />
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-semibold text-slate-500">Assistant</p>
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm text-sm text-slate-400 italic">
                    Thinking of a simple explanation for you...
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* Input Area */}
        <footer className="p-4 md:p-8 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)]">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSend} className="relative flex items-center group">
              <textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 pr-16 text-[15px] focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 resize-none transition-all placeholder:text-slate-400"
                rows={1}
                placeholder="Ask me anything..."
              />
              <button 
                type="submit"
                disabled={!input.trim() || isLoading}
                className={`absolute right-3 p-2 rounded-lg transition-all shadow-lg ${
                  !input.trim() || isLoading
                    ? "bg-slate-200 text-slate-400 shadow-none cursor-not-allowed"
                    : "bg-orange-600 text-white hover:bg-orange-700 shadow-orange-500/20"
                }`}
              >
                <Send size={18} />
              </button>
            </form>
            <p className="mt-3 text-center text-[10px] text-slate-400 font-medium uppercase tracking-wider">
              AI can make mistakes. Verify important information.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
