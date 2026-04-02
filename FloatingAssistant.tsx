import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

export type AssistantType = 'dog' | 'cat' | 'dinosaur' | 'giraffe';

interface FloatingAssistantProps {
  isVisible: boolean;
  onClick: () => void;
  type: AssistantType;
}

const ASSISTANT_ICONS: Record<AssistantType, string> = {
  dog: 'https://img.icons8.com/ios/100/ffffff/dog.png',
  cat: 'https://img.icons8.com/ios/100/ffffff/cat.png',
  dinosaur: 'https://img.icons8.com/ios/100/ffffff/dinosaur.png',
  giraffe: 'https://img.icons8.com/ios/100/ffffff/giraffe.png',
};

const ASSISTANT_MESSAGES: Record<AssistantType, string> = {
  dog: '汪！需要写作灵感吗？',
  cat: '喵~ 让我帮你理清思路吧。',
  dinosaur: '吼！来场头脑风暴吗？',
  giraffe: '嘿！站得高看得远，我来帮你。',
};

export const FloatingAssistant: React.FC<FloatingAssistantProps> = ({ isVisible, onClick, type }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ scale: 0, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0, opacity: 0, y: 20 }}
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={onClick}
          className="fixed bottom-8 right-8 z-40 cursor-pointer group"
        >
          <div className="relative">
            {/* Tooltip */}
            <div className="absolute bottom-full right-0 mb-4 px-3 py-1.5 bg-white text-black text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl pointer-events-none">
              {ASSISTANT_MESSAGES[type]}
              <div className="absolute top-full right-4 border-8 border-transparent border-t-white" />
            </div>
            
            {/* Assistant Icon */}
            <div className="w-16 h-16 glass rounded-2xl shadow-2xl flex items-center justify-center overflow-hidden border-2 border-white/20 p-3">
              <img 
                src={ASSISTANT_ICONS[type]} 
                alt={type} 
                className="w-full h-full object-contain opacity-80 group-hover:opacity-100 transition-opacity"
                referrerPolicy="no-referrer"
              />
            </div>
            
            {/* Pulse effect */}
            <div className="absolute inset-0 bg-white/20 rounded-2xl animate-ping opacity-10" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
