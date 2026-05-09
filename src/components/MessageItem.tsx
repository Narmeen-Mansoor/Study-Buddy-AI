import { motion } from "motion/react";
import ReactMarkdown from "react-markdown";
import { User, Sparkles } from "lucide-react";
import { Message } from "../types";

interface MessageItemProps {
  message: Message;
}

export function MessageItem({ message }: MessageItemProps) {
  const isAssistant = message.role === "assistant";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full gap-4 ${isAssistant ? "justify-start" : "flex-row-reverse"} mb-8`}
    >
      <div 
        className={`flex-shrink-0 w-8 h-8 rounded flex items-center justify-center text-[10px] font-bold text-white ${
          isAssistant ? "bg-emerald-500" : "bg-orange-600"
        }`}
      >
        {isAssistant ? "AI" : "JD"}
      </div>
      
      <div className={`flex flex-col gap-1 ${isAssistant ? "items-start" : "items-end"} max-w-[80%]`}>
        <p className="text-xs font-semibold text-slate-500">
          {isAssistant ? "Assistant" : "You"}
        </p>
        <div
          className={`px-4 py-4 rounded-2xl shadow-sm text-[15px] leading-relaxed ${
            isAssistant
              ? "bg-white text-slate-800 rounded-tl-none border border-slate-200"
              : "bg-orange-600 text-white rounded-tr-none"
          }`}
        >
          <div className="prose prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-slate-800 prose-pre:text-slate-100">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
