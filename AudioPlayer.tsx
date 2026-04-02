import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Play, Pause, Music, SkipBack, SkipForward, AlertCircle, User, Headphones } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Track {
  id: string;
  name: string;
  url: string;
}

interface SpotifyUser {
  display_name: string;
  images: { url: string }[];
}

interface AudioPlayerProps {
  tracks: Track[];
  currentTrackIndex: number;
  onTrackChange: (index: number) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  spotifyUser: SpotifyUser | null;
  onOpenLibrary: () => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ 
  tracks, 
  currentTrackIndex, 
  onTrackChange, 
  isPlaying,
  setIsPlaying,
  spotifyUser,
  onOpenLibrary
}) => {
  const [volume, setVolume] = useState(0.5);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = tracks[currentTrackIndex];

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  // Handle track change
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      // Set referrerPolicy to avoid hotlinking issues with some hosts
      (audio as any).referrerPolicy = "no-referrer";
      
      audio.pause();
      setError(null);
      audio.load();
      
      if (isPlaying) {
        audio.play().catch(err => {
          if (err.name !== 'AbortError') {
            console.error("Track change play failed:", err);
            setIsPlaying(false);
          }
        });
      }
    }
  }, [currentTrackIndex]);

  // Sync audio element with isPlaying prop
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      // Only play if not already playing (to avoid AbortError on rapid clicks)
      if (audio.paused) {
        audio.play().catch(err => {
          if (err.name !== 'AbortError') {
            console.error("Sync play failed:", err);
            setIsPlaying(false);
          }
        });
      }
    } else {
      if (!audio.paused) {
        audio.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      (audioRef.current as any).referrerPolicy = "no-referrer";
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const nextTrack = () => {
    onTrackChange((currentTrackIndex + 1) % tracks.length);
  };

  const prevTrack = () => {
    onTrackChange((currentTrackIndex - 1 + tracks.length) % tracks.length);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-4 glass px-6 py-3 rounded-full shadow-2xl border border-white/10">
        <audio 
          ref={audioRef} 
          src={currentTrack.url} 
          onEnded={nextTrack}
          onError={(e) => {
            const errorMsg = e.currentTarget.error?.message || "音频加载失败";
            console.error("Audio error:", errorMsg);
            setError(errorMsg);
            setIsPlaying(false);
          }}
        />
        
        {/* Playback Controls */}
        <div className="flex items-center gap-3">
          <button 
            onClick={prevTrack}
            className="text-white/40 hover:text-white transition-colors"
            title="上一首"
          >
            <SkipBack size={18} />
          </button>
          
          <button 
            onClick={togglePlay}
            className="w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            title={isPlaying ? "暂停" : "播放"}
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
          </button>

          <button 
            onClick={nextTrack}
            className="text-white/40 hover:text-white transition-colors"
            title="下一首"
          >
            <SkipForward size={18} />
          </button>
        </div>

        {/* Current Track Info */}
        <div className="flex items-center gap-2 border-l border-white/10 pl-4 max-w-[180px]">
          <Music size={16} className="text-white/40 shrink-0" />
          <div className="flex flex-col overflow-hidden">
            <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">正在播放</span>
            <span className="text-xs text-white/90 font-medium truncate">{currentTrack.name}</span>
          </div>
          <button 
            onClick={onOpenLibrary}
            className="ml-2 p-1.5 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-all"
            title="打开音乐库"
          >
            <Headphones size={14} />
          </button>
        </div>

        {/* Volume */}
        <div className="flex items-center gap-2 border-l border-white/10 pl-4 group">
          <button onClick={() => setVolume(v => v === 0 ? 0.5 : 0)} className="text-white/40 hover:text-white transition-colors">
            {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-16 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white hover:bg-white/20 transition-colors"
          />
        </div>

        {/* Spotify User Badge */}
        {spotifyUser && (
          <div className="flex items-center gap-2 border-l border-white/10 pl-4">
            {spotifyUser.images?.[0] ? (
              <img 
                src={spotifyUser.images[0].url} 
                alt={spotifyUser.display_name}
                className="w-7 h-7 rounded-full border border-white/20"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-7 h-7 bg-white/10 rounded-full flex items-center justify-center">
                <User size={14} className="text-white/60" />
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-[10px] text-white/90 font-bold truncate max-w-[60px]">
                {spotifyUser.display_name}
              </span>
              <span className="text-[8px] text-white/40 uppercase tracking-tighter">Spotify</span>
            </div>
          </div>
        )}
      </div>
      
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="flex items-center gap-2 px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-full"
          >
            <AlertCircle size={12} className="text-red-400" />
            <span className="text-[10px] text-red-200 font-medium">{error}</span>
            <button onClick={() => setError(null)} className="text-[10px] text-red-400/60 hover:text-red-400 ml-1">×</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
