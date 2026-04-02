import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { Trash2, Copy, Download, Check, Palette, Maximize2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { RichTextEditor } from './RichTextEditor';

interface WriterProps {
  onTextChange: (text: string) => void;
  initialText?: string;
  isChatOpen: boolean;
  theme: 'dark' | 'light';
}

const FONTS = [
  { name: '默认', value: 'var(--font-sans)' },
  { name: '衬线', value: 'serif' },
  { name: '等宽', value: 'monospace' },
  { name: '楷体', value: 'STKaiti, KaiTi, serif' },
];

const SIZES = ['16px', '18px', '20px', '24px', '32px'];
const COLORS = ['#ffffff', '#e0e0e0', '#bdbdbd', '#9e9e9e', '#ffccbc', '#c8e6c9', '#bbdefb'];

export const Writer: React.FC<WriterProps> = ({ onTextChange, initialText = "", isChatOpen, theme }) => {
  const [content, setContent] = useState(() => {
    const saved = localStorage.getItem('immersive_writer_content');
    return saved || initialText || '<p>开始你的创作...</p>';
  });
  const [copied, setCopied] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [wordCount, setWordCount] = useState(0);
  const [transparency, setTransparency] = useState(30); // 0-100
  
  // Resizing state
  const [size, setSize] = useState(() => {
    const saved = localStorage.getItem('writer_box_size');
    return saved ? JSON.parse(saved) : { width: 896, height: 600 };
  });
  const [isResizing, setIsResizing] = useState<false | 'width' | 'height' | 'both'>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('writer_box_size', JSON.stringify(size));
  }, [size]);

  const startResizing = useCallback((direction: 'width' | 'height' | 'both') => (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(direction);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback((e: MouseEvent) => {
    if (isResizing && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const newWidth = isResizing === 'height' ? size.width : Math.max(400, e.clientX - rect.left);
      const newHeight = isResizing === 'width' ? size.height : Math.max(300, e.clientY - rect.top);
      setSize({ width: newWidth, height: newHeight });
    }
  }, [isResizing, size.width, size.height]);

  useEffect(() => {
    if (isResizing) {
      const cursor = isResizing === 'width' ? 'ew-resize' : isResizing === 'height' ? 'ns-resize' : 'nwse-resize';
      document.body.style.cursor = cursor;
      document.body.style.userSelect = 'none';
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    } else {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    }
    return () => {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    onTextChange(newContent);
    localStorage.setItem('immersive_writer_content', newContent);
  };

  const handleClear = () => {
    if (window.confirm('确定要清空所有内容吗？')) {
      setContent('<p></p>');
      onTextChange('');
      localStorage.removeItem('immersive_writer_content');
    }
  };

  const handleCopy = async () => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const plainText = tempDiv.textContent || tempDiv.innerText || '';
    await navigator.clipboard.writeText(plainText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    const plainText = tempDiv.textContent || tempDiv.innerText || '';
    const blob = new Blob([plainText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `创作_${new Date().toLocaleDateString()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadDoc = () => {
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' "+
            "xmlns:w='urn:schemas-microsoft-com:office:word' "+
            "xmlns='http://www.w3.org/TR/REC-html40'>"+
            "<head><meta charset='utf-8'><title>Export HTML to Word</title></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + content + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `创作_${new Date().toLocaleDateString()}.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  return (
    <motion.div
      animate={{ 
        x: isChatOpen ? -200 : 0,
        scale: isChatOpen ? 0.95 : 1
      }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="relative z-10 w-full flex justify-center px-6"
    >
      <div 
        ref={containerRef}
        className={cn(
          "rounded-2xl p-8 shadow-2xl transition-all duration-500 relative group flex flex-col",
          theme === 'dark' ? "border border-white/10" : "bg-white/80 backdrop-blur-xl border border-white/40",
          isResizing && "transition-none"
        )}
        style={{ 
          width: size.width,
          height: size.height,
          backgroundColor: theme === 'dark' ? `rgba(0, 0, 0, ${transparency / 100})` : `rgba(255, 255, 255, ${Math.max(0.6, transparency / 100)})`,
          backdropFilter: 'blur(16px)'
        }}
      >
        {/* Resize Handles */}
        <div 
          onMouseDown={startResizing('width')}
          className="absolute top-0 right-0 w-2 h-full cursor-ew-resize hover:bg-white/5 transition-colors z-20"
        />
        <div 
          onMouseDown={startResizing('height')}
          className="absolute bottom-0 left-0 w-full h-2 cursor-ns-resize hover:bg-white/5 transition-colors z-20"
        />
        <div 
          onMouseDown={startResizing('both')}
          className="absolute bottom-0 right-0 w-6 h-6 cursor-nwse-resize flex items-end justify-end p-1 opacity-0 group-hover:opacity-100 transition-opacity z-20"
        >
          <div className="w-1.5 h-1.5 bg-white/40 rounded-full mb-0.5 mr-0.5 shadow-sm" />
          <div className="absolute bottom-1 right-1 w-3 h-3 border-r-2 border-b-2 border-white/20 rounded-br-sm" />
        </div>

        {/* Top Toolbar: File Operations & Transparency */}
        <div className="mb-4 flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-4 shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <span className={cn("text-[10px] uppercase tracking-wider opacity-40", theme === 'dark' ? "text-white" : "text-black")}>
                透明度
              </span>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={transparency} 
                onChange={(e) => setTransparency(parseInt(e.target.value))}
                className="w-24 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white/40"
                title="调整背景透明度"
              />
              <span className={cn("text-[10px] font-mono opacity-40 w-8", theme === 'dark' ? "text-white" : "text-black")}>
                {transparency}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSize({ width: 896, height: 600 })}
              title="重置大小 (Reset Size)"
              className={cn("flex items-center gap-1 text-xs transition-colors pr-3", theme === 'dark' ? "text-white/50 hover:text-white" : "text-black/50 hover:text-black")}
            >
              <Maximize2 size={14} />
              重置
            </button>
            <button 
              onClick={handleCopy}
              title="复制纯文本 (Copy Plain Text)"
              className={cn("flex items-center gap-1 text-xs transition-colors", theme === 'dark' ? "text-white/50 hover:text-white" : "text-black/50 hover:text-black")}
            >
              {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
              {copied ? '已复制' : '复制'}
            </button>
            <div className="flex items-center gap-1 border-x border-black/5 dark:border-white/10 px-3">
              <button 
                onClick={handleDownloadTxt}
                title="保存为 TXT (Save as TXT)"
                className={cn("flex items-center gap-1 text-xs transition-colors", theme === 'dark' ? "text-white/50 hover:text-white" : "text-black/50 hover:text-black")}
              >
                <Download size={14} />
                TXT
              </button>
              <button 
                onClick={handleDownloadDoc}
                title="保存为 Word (Save as Word)"
                className={cn("flex items-center gap-1 text-xs transition-colors ml-2", theme === 'dark' ? "text-white/50 hover:text-white" : "text-black/50 hover:text-black")}
              >
                <Download size={14} />
                Word
              </button>
            </div>
            <button 
              onClick={handleClear}
              title="清空所有内容 (Clear All)"
              className="flex items-center gap-1 text-xs text-red-500/60 hover:text-red-500 transition-colors"
            >
              <Trash2 size={14} />
              清空
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-hidden min-h-0">
          <RichTextEditor 
            content={content}
            onChange={handleContentChange}
            onCharacterCountChange={setCharCount}
            onWordCountChange={setWordCount}
            theme={theme}
          />
        </div>
        
        <div className={cn("mt-4 flex items-center justify-between text-xs font-mono shrink-0", theme === 'dark' ? "text-white/40" : "text-black/40")}>
          <div className="flex gap-4">
            <span>{charCount} 字符</span>
            <span>{wordCount} 词</span>
          </div>
          <span className="opacity-20 italic">沉浸式创作中...</span>
        </div>
      </div>
    </motion.div>
  );
};


