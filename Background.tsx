import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface BackgroundProps {
  imageUrl: string;
  overlayOpacity: number;
}

export const Background: React.FC<BackgroundProps> = ({ imageUrl, overlayOpacity }) => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        <motion.div
          key={imageUrl}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <img
            src={imageUrl}
            alt="Background"
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          {/* Dynamic overlay based on settings */}
          <div 
            className="absolute inset-0 bg-black transition-opacity duration-500" 
            style={{ opacity: overlayOpacity }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
