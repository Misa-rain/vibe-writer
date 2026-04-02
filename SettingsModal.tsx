import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Dog, Cat, Ghost, Bird } from 'lucide-react';
import { AssistantType } from './FloatingAssistant';
import { cn } from '../lib/utils';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  overlayOpacity: number;
  setOverlayOpacity: (value: number) => void;
  assistantType: AssistantType;
  setAssistantType: (type: AssistantType) => void;
  writerTheme: 'dark' | 'light';
  setWriterTheme: (theme: 'dark' | 'light') => void;
}

const ASSISTANT_OPTIONS: { id: AssistantType; label: string; icon: string }[] = [
  { id: 'dog', label: '小狗', icon: 'https://img.icons8.com/ios/100/ffffff/dog.png' },
  { id: 'cat', label: '小猫', icon: 'https://img.icons8.com/ios/100/ffffff/cat.png' },
  { id: 'dinosaur', label: '恐龙', icon: 'https://img.icons8.com/ios/100/ffffff/dinosaur.png' },
  { id: 'giraffe', label: '长颈鹿', icon: 'https://img.icons8.com/ios/100/ffffff/giraffe.png' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  overlayOpacity, 
  setOverlayOpacity,
  assistantType,
  setAssistantType,
  writerTheme,
  setWriterTheme
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="glass-dark relative w-full max-w-md rounded-2xl p-8 shadow-2xl"
          >
            <button 
              onClick={onClose}
              className="absolute right-6 top-6 text-white/40 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
            
            <h2 className="mb-8 text-xl font-medium text-white/90">偏好设置</h2>
            
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm text-white/60">壁纸遮罩比例 (暗度)</label>
                  <span className="text-xs font-mono text-white/40">{Math.round(overlayOpacity * 100)}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="0.9" 
                  step="0.05" 
                  value={overlayOpacity}
                  onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                />
              </div>

              <div className="space-y-4">
                <label className="text-sm text-white/60">写作框主题</label>
                <div className="flex gap-4">
                  <button 
                    onClick={() => setWriterTheme('dark')}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-xs transition-all border",
                      writerTheme === 'dark' ? "bg-white/10 border-white/30 text-white" : "bg-white/5 border-transparent text-white/40"
                    )}
                  >
                    黑色遮罩
                  </button>
                  <button 
                    onClick={() => setWriterTheme('light')}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-xs transition-all border",
                      writerTheme === 'light' ? "bg-white/80 border-white/30 text-black" : "bg-white/5 border-transparent text-white/40"
                    )}
                  >
                    白色遮罩
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm text-white/60">AI 助手形象</label>
                <div className="grid grid-cols-4 gap-3">
                  {ASSISTANT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setAssistantType(opt.id)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all border ${
                        assistantType === opt.id 
                          ? 'bg-white/10 border-white/30' 
                          : 'bg-white/5 border-transparent hover:bg-white/10'
                      }`}
                    >
                      <img src={opt.icon} alt={opt.label} className="w-8 h-8 opacity-70" referrerPolicy="no-referrer" />
                      <span className="text-[10px] text-white/60">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="pt-4 border-t border-white/5">
                <p className="text-[10px] text-white/20 text-center">
                  vibe Writing v1.2 • 专注创作，灵感随行
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
