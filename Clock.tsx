import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

export const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = time.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  });
  
  const dateString = time.toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  });

  return (
    <div className="flex flex-col items-end text-white/90">
      <div className="text-5xl font-light tracking-tighter">
        {timeString}
      </div>
      <div className="text-xs font-medium tracking-widest uppercase opacity-50 mt-1">
        {dateString}
      </div>
    </div>
  );
};
