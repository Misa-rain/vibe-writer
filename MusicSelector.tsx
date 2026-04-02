import React from 'react';
import { X, Music, LogIn, User, LogOut, Disc, Headphones, Radio, Trash2 } from 'lucide-react';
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

interface MusicSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  tracks: Track[];
  currentTrackIndex: number;
  onTrackSelect: (index: number) => void;
  spotifyUser: SpotifyUser | null;
  onSpotifyLogin: () => void;
  onLogout: () => void;
  isLoggingIn: boolean;
  isPlaying: boolean;
  onAddNetEaseTrack: (id: string) => void;
  onDeleteTrack: (id: string) => void;
}

export const MusicSelector: React.FC<MusicSelectorProps> = ({
  isOpen,
  onClose,
  tracks,
  currentTrackIndex,
  onTrackSelect,
  spotifyUser,
  onSpotifyLogin,
  onLogout,
  isLoggingIn,
  isPlaying,
  onAddNetEaseTrack,
  onDeleteTrack
}) => {
  const [neteaseId, setNeteaseId] = React.useState('');

  const handleAddTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (neteaseId.trim()) {
      onAddNetEaseTrack(neteaseId.trim());
      setNeteaseId('');
    }
  };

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
            className="relative w-full max-w-2xl glass rounded-3xl overflow-hidden shadow-2xl border border-white/10"
          >
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <h2 className="text-xl font-light text-white tracking-widest uppercase">音乐库 <span className="font-bold">Library</span></h2>
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white/60 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Local Tracks */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-white/40 mb-4">
                    <Disc size={16} />
                    <span className="text-xs font-bold uppercase tracking-widest">内置氛围音乐</span>
                  </div>
                    <div className="space-y-2">
                      {tracks.map((track, index) => (
                        <div key={track.id} className="group relative flex items-center gap-2">
                          <button
                            onClick={() => onTrackSelect(index)}
                            className={`flex-1 flex items-center gap-3 p-3 rounded-xl transition-all ${
                              currentTrackIndex === index 
                                ? 'bg-white/20 text-white shadow-lg' 
                                : 'hover:bg-white/10 text-white/60 hover:text-white'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              currentTrackIndex === index ? 'bg-white text-black' : 'bg-white/5'
                            }`}>
                              <Music size={14} />
                            </div>
                            <span className="text-sm font-medium truncate">{track.name}</span>
                            {currentTrackIndex === index && isPlaying && (
                              <div className="ml-auto flex gap-0.5">
                                <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-0.5 bg-white" />
                                <motion.div animate={{ height: [8, 4, 8] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-0.5 bg-white" />
                                <motion.div animate={{ height: [4, 10, 4] }} transition={{ repeat: Infinity, duration: 0.7 }} className="w-0.5 bg-white" />
                              </div>
                            )}
                          </button>
                          {track.id.startsWith('wy-custom-') && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteTrack(track.id);
                              }}
                              className="p-2 text-white/20 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                              title="删除此歌曲"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                </div>

                {/* External Services */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2 text-white/40 mb-4">
                    <Headphones size={16} />
                    <span className="text-xs font-bold uppercase tracking-widest">外部服务</span>
                  </div>
                  
                  <div className="space-y-4">
                    {/* NetEase Music ID Input */}
                    <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
                          <span className="text-xs text-white font-bold">网</span>
                        </div>
                        <span className="text-sm font-bold text-white">网易云音乐</span>
                      </div>
                      <form onSubmit={handleAddTrack} className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="输入歌曲 ID" 
                          value={neteaseId}
                          onChange={(e) => setNeteaseId(e.target.value)}
                          className="flex-1 bg-black/20 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-red-500/50 transition-colors"
                        />
                        <button 
                          type="submit"
                          className="px-3 py-1.5 bg-red-500 text-white text-[10px] font-bold rounded-lg hover:bg-red-600 transition-colors"
                        >
                          添加
                        </button>
                      </form>
                      <p className="mt-2 text-[8px] text-white/30">输入网易云音乐歌曲 ID (如: 277382) 即可播放</p>
                    </div>

                    {/* Spotify */}
                    <div className="p-4 rounded-2xl bg-[#1DB954]/10 border border-[#1DB954]/20">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[#1DB954] flex items-center justify-center">
                            <Radio size={16} className="text-black" />
                          </div>
                          <span className="text-sm font-bold text-white">Spotify</span>
                        </div>
                        {spotifyUser ? (
                          <button onClick={onLogout} className="text-[10px] text-white/40 hover:text-red-400 transition-colors uppercase tracking-widest font-bold">登出</button>
                        ) : (
                          <button 
                            onClick={onSpotifyLogin} 
                            disabled={isLoggingIn}
                            className="px-3 py-1 bg-[#1DB954] text-black text-[10px] font-bold rounded-full hover:scale-105 transition-transform disabled:opacity-50"
                          >
                            {isLoggingIn ? '连接中...' : '连接'}
                          </button>
                        )}
                      </div>
                      
                      {spotifyUser ? (
                        <div className="flex items-center gap-3 bg-black/20 p-3 rounded-xl border border-white/5">
                          {spotifyUser.images?.[0] ? (
                            <img src={spotifyUser.images[0].url} alt={spotifyUser.display_name} className="w-10 h-10 rounded-full border border-white/10" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center"><User size={20} className="text-white/40" /></div>
                          )}
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-white">{spotifyUser.display_name}</span>
                            <span className="text-[10px] text-white/40">已连接到您的账户</span>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[10px] text-white/40 leading-relaxed">连接您的 Spotify 账户，在写作时播放您的个人歌单。</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
