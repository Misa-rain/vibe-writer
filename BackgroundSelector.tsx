import React from 'react';
import { X, CloudRain, Palmtree, Coffee, Leaf } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface BackgroundCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  images: string[];
}

export const BACKGROUND_CATEGORIES: BackgroundCategory[] = [
  {
    id: 'rainy',
    name: '雨天城市',
    icon: <CloudRain size={18} />,
    images: [
      'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1501908734255-16579c18c25f?auto=format&fit=crop&w=800&q=80',
      'https://unsplash.com/photos/a-person-holding-an-umbrella-on-a-rainy-night-cUYcvfDhUdI',
    ]
  },
  {
    id: 'beach',
    name: '海边度假',
    icon: <Palmtree size={18} />,
    images: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1495954484750-af469f2f9be5?auto=format&fit=crop&w=800&q=80',
    ]
  },
  {
    id: 'cafe',
    name: '氛围咖啡馆',
    icon: <Coffee size={18} />,
    images: [
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
    ]
  },
  {
    id: 'nature',
    name: '宁静自然',
    icon: <Leaf size={18} />,
    images: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80',
    ]
  }
];

interface BackgroundSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  currentUrl: string;
  onSelect: (url: string) => void;
}

export const BackgroundSelector: React.FC<BackgroundSelectorProps> = ({ isOpen, onClose, currentUrl, onSelect }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-4xl glass rounded-3xl overflow-hidden shadow-2xl border border-white/10"
          >
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <h2 className="text-xl font-light text-white tracking-widest uppercase">背景库 <span className="font-bold">Gallery</span></h2>
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white/60 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="space-y-10">
                {BACKGROUND_CATEGORIES.map((category) => (
                  <div key={category.id} className="space-y-4">
                    <div className="flex items-center gap-2 text-white/80">
                      {category.icon}
                      <span className="text-sm font-medium tracking-wider">{category.name}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {category.images.map((url, idx) => (
                        <motion.button
                          key={idx}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            onSelect(url);
                            onClose();
                          }}
                          className={`relative aspect-video rounded-xl overflow-hidden border-2 transition-all ${
                            currentUrl === url ? 'border-white shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'border-transparent hover:border-white/50'
                          }`}
                        >
                          <img 
                            src={url} 
                            alt={`${category.name} ${idx + 1}`} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          {currentUrl === url && (
                            <div className="absolute inset-0 bg-white/10 flex items-center justify-center">
                              <div className="bg-white text-black text-[10px] font-bold px-2 py-0.5 rounded">当前使用</div>
                            </div>
                          )}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
