import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Bot, User, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { AssistantType } from './FloatingAssistant';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface ChatDialogProps {
  isOpen: boolean;
  onClose: () => void;
  assistantType: AssistantType;
}

const ASSISTANT_NAMES: Record<AssistantType, string> = {
  dog: '小狗助手',
  cat: '小猫助手',
  dinosaur: '恐龙助手',
  giraffe: '长颈鹿助手',
};

export const ChatDialog: React.FC<ChatDialogProps> = ({ isOpen, onClose, assistantType }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: `你好！我是你的${ASSISTANT_NAMES[assistantType]}。有什么我可以帮你的吗？` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const chat = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: `你是一个全能的 AI 助手，当前化身为一个${ASSISTANT_NAMES[assistantType]}。
          你可以进行任何主题的对话，回答问题，提供建议，或者只是闲聊。
          你的能力涵盖了广泛的知识领域，包括但不限于：
          - 创意写作与编辑（润色、灵感、语法纠正）
          - 科学、技术、历史、艺术等知识查询
          - 逻辑推理与问题解决
          - 情感陪伴与日常闲聊
          你的语气应该是友好、博学且富有幽默感的。请始终保持你作为${ASSISTANT_NAMES[assistantType]}的身份特征。`,
        }
      });

      // Prepare history for the chat
      const history = messages.slice(1).map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      // We use sendMessageStream for a better experience
      const streamResponse = await chat.sendMessageStream({
        message: userMessage,
      });

      let fullResponse = "";
      setMessages(prev => [...prev, { role: 'model', content: "" }]);

      for await (const chunk of streamResponse) {
        const text = chunk.text;
        if (text) {
          fullResponse += text;
          setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = { role: 'model', content: fullResponse };
            return newMessages;
          });
        }
      }
    } catch (error) {
      console.error("AI Chat Error:", error);
      setMessages(prev => [...prev, { role: 'model', content: "发生了一些错误，请稍后再试。" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm glass-dark shadow-2xl flex flex-col border-l border-white/10"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg">
                <Bot size={20} className="text-white/80" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white/90">{ASSISTANT_NAMES[assistantType]}</h3>
                <p className="text-[10px] text-white/40 uppercase tracking-widest">Gemini AI Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setMessages([{ role: 'model', content: `你好！我是你的${ASSISTANT_NAMES[assistantType]}。有什么我可以帮你的吗？` }])}
                className="px-2 py-1 hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white text-[10px] font-bold uppercase tracking-widest"
              >
                清除
              </button>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/40 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 hide-scrollbar">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-white/20' : 'bg-white/10'}`}>
                    {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className={`p-3 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-white/10 text-white/90 rounded-tr-none' : 'bg-white/5 text-white/80 rounded-tl-none'}`}>
                    <div className="markdown-body prose prose-invert prose-sm">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex gap-3 items-center text-white/40">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                    <Loader2 size={16} className="animate-spin" />
                  </div>
                  <span className="text-xs italic">正在思考...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-6 border-t border-white/10">
            <div className="relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="输入任何问题或对话..."
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white/90 placeholder-white/20 outline-none focus:border-white/30 transition-colors resize-none h-20"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="absolute right-3 bottom-3 p-2 bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10 rounded-lg transition-all text-white/80"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
