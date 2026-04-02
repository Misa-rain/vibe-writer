import React from 'react';
import { Settings, Image as ImageIcon, Music, Info, Maximize2, Minimize2 } from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  onBackgroundGalleryClick: () => void;
  onMusicLibraryClick: () => void;
  onSettingsClick: () => void;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  onBackgroundGalleryClick, 
  onMusicLibraryClick,
  onSettingsClick, 
  isFullscreen, 
  toggleFullscreen 
}) => {
  return (
    <motion.div 
      initial={{ x: 60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="fixed right-6 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-6"
    >
      <SidebarItem icon={<ImageIcon size={20} />} label="背景库" onClick={onBackgroundGalleryClick} />
      <SidebarItem icon={<Music size={20} />} label="音乐库" onClick={onMusicLibraryClick} />
      <SidebarItem 
        icon={isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />} 
        label={isFullscreen ? "退出全屏" : "全屏模式"} 
        onClick={toggleFullscreen} 
      />
      <SidebarItem icon={<Settings size={20} />} label="设置" onClick={onSettingsClick} />
      <SidebarItem icon={<Info size={20} />} label="关于" />
    </motion.div>
  );
};

const SidebarItem: React.FC<{ icon: React.ReactNode; label: string; onClick?: () => void }> = ({ icon, label, onClick }) => (
  <div className="group relative flex items-center">
    <button 
      onClick={onClick}
      className="p-3 rounded-full glass hover:bg-white/20 transition-all duration-300 text-white/70 hover:text-white"
    >
      {icon}
    </button>
    <span className="absolute right-14 px-3 py-1 rounded bg-black/80 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
      {label}
    </span>
  </div>
);
