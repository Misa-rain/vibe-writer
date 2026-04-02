import { useState, useEffect, useCallback } from 'react';
import { Background } from './components/Background';
import { Writer } from './components/Writer';
import { AudioPlayer } from './components/AudioPlayer';
import { Sidebar } from './components/Sidebar';
import { Clock } from './components/Clock';
import { SettingsModal } from './components/SettingsModal';
import { ChatDialog } from './components/ChatDialog';
import { FloatingAssistant, AssistantType } from './components/FloatingAssistant';
import { BackgroundSelector, BACKGROUND_CATEGORIES } from './components/BackgroundSelector';
import { MusicSelector } from './components/MusicSelector';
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

const TRACKS: Track[] = [
  { id: 'rain', name: '雨夜', url: 'https://actions.google.com/sounds/v1/weather/rain_on_roof.ogg' },
  { id: 'wy-1', name: '钢琴曲', url: 'https://music.163.com/song/media/outer/url?id=29137868.mp3' },
  { id: 'wy-3', name: '自然风', url: 'https://music.163.com/song/media/outer/url?id=2690037883.mp3' },
  { id: 'wy-4', name: '纯音乐', url: 'https://music.163.com/song/media/outer/url?id=139774.mp3' },
];

export default function App() {
  // Background State
  const [currentBgUrl, setCurrentBgUrl] = useState(BACKGROUND_CATEGORIES[0].images[0]);
  const [isBgSelectorOpen, setIsBgSelectorOpen] = useState(false);

  // Music State
  const [customTracks, setCustomTracks] = useState<Track[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMusicSelectorOpen, setIsMusicSelectorOpen] = useState(false);
  const [spotifyUser, setSpotifyUser] = useState<SpotifyUser | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const allTracks = [...TRACKS, ...customTracks];

  const handleAddNetEaseTrack = (id: string) => {
    const newTrack: Track = {
      id: `wy-custom-${id}`,
      name: `网易云音乐 ID: ${id}`,
      url: `https://music.163.com/song/media/outer/url?id=${id}.mp3`
    };
    setCustomTracks(prev => [...prev, newTrack]);
    setCurrentTrackIndex(allTracks.length);
  };

  const handleDeleteTrack = (id: string) => {
    const deletedIndex = allTracks.findIndex(t => t.id === id);
    setCustomTracks(prev => prev.filter(track => track.id !== id));
    
    if (currentTrackIndex === deletedIndex) {
      setCurrentTrackIndex(0);
    } else if (currentTrackIndex > deletedIndex) {
      setCurrentTrackIndex(prev => prev - 1);
    }
  };

  // Other UI State
  const [text, setText] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  const [writerTheme, setWriterTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('writer_box_theme');
    return (saved as 'dark' | 'light') || 'dark';
  });
  const [assistantType, setAssistantType] = useState<AssistantType>(() => {
    const saved = localStorage.getItem('writer_assistant_type');
    return (saved as AssistantType) || 'dog';
  });
  const [overlayOpacity, setOverlayOpacity] = useState(() => {
    const saved = localStorage.getItem('writer_overlay_opacity');
    return saved ? parseFloat(saved) : 0.3;
  });

  // Spotify Logic
  const fetchSpotifyUser = async () => {
    try {
      const response = await fetch('/api/spotify/me');
      if (response.ok) {
        const data = await response.json();
        setSpotifyUser(data);
      } else {
        setSpotifyUser(null);
      }
    } catch (err) {
      console.error("Failed to fetch Spotify user:", err);
    }
  };

  useEffect(() => {
    fetchSpotifyUser();

    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) return;
      if (event.data?.type === 'SPOTIFY_AUTH_SUCCESS') {
        fetchSpotifyUser();
        setIsLoggingIn(false);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleSpotifyLogin = async () => {
    setIsLoggingIn(true);
    try {
      const response = await fetch('/api/auth/spotify/url');
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.details || errorData.error || 'Failed to get auth URL';
        alert(`Spotify 配置错误:\n${errorMessage}`);
        throw new Error(errorMessage);
      }
      const { url } = await response.json();
      const width = 600;
      const height = 700;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;
      window.open(url, 'spotify_login', `width=${width},height=${height},left=${left},top=${top}`);
    } catch (err: any) {
      console.error("Spotify login error:", err);
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setSpotifyUser(null);
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  // Save settings
  useEffect(() => {
    localStorage.setItem('writer_overlay_opacity', overlayOpacity.toString());
    localStorage.setItem('writer_assistant_type', assistantType);
    localStorage.setItem('writer_box_theme', writerTheme);
  }, [overlayOpacity, assistantType, writerTheme]);

  // Hide controls after inactivity
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const handleMouseMove = () => {
      setShowControls(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (!isSettingsOpen && !isBgSelectorOpen && !isMusicSelectorOpen) setShowControls(false);
      }, 3000);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(timeout);
    };
  }, [isSettingsOpen, isBgSelectorOpen, isMusicSelectorOpen]);

  return (
    <div className="relative h-screen w-screen flex flex-col items-center justify-center overflow-hidden">
      <Background imageUrl={currentBgUrl} overlayOpacity={overlayOpacity} />

      <Writer onTextChange={setText} isChatOpen={isChatOpen} theme={writerTheme} />

      <AnimatePresence>
        {showControls && (
          <>
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="fixed bottom-8 z-20"
            >
              <AudioPlayer 
                tracks={allTracks}
                currentTrackIndex={currentTrackIndex}
                onTrackChange={setCurrentTrackIndex}
                isPlaying={isPlaying}
                setIsPlaying={setIsPlaying}
                spotifyUser={spotifyUser}
                onOpenLibrary={() => setIsMusicSelectorOpen(true)}
              />
            </motion.div>

            <Sidebar 
              onBackgroundGalleryClick={() => setIsBgSelectorOpen(true)} 
              onMusicLibraryClick={() => setIsMusicSelectorOpen(true)}
              onSettingsClick={() => setIsSettingsOpen(true)}
              isFullscreen={isFullscreen}
              toggleFullscreen={toggleFullscreen}
            />

            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="fixed top-8 right-8 z-20"
            >
              <Clock />
            </motion.div>

            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="fixed top-8 left-8 z-20"
            >
              <h1 className="text-2xl font-light tracking-widest text-white/80 uppercase">
                vibe <span className="font-bold">Writing</span>
              </h1>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <BackgroundSelector 
        isOpen={isBgSelectorOpen}
        onClose={() => setIsBgSelectorOpen(false)}
        currentUrl={currentBgUrl}
        onSelect={setCurrentBgUrl}
      />

      <MusicSelector 
        isOpen={isMusicSelectorOpen}
        onClose={() => setIsMusicSelectorOpen(false)}
        tracks={allTracks}
        currentTrackIndex={currentTrackIndex}
        onTrackSelect={setCurrentTrackIndex}
        spotifyUser={spotifyUser}
        onSpotifyLogin={handleSpotifyLogin}
        onLogout={handleLogout}
        isLoggingIn={isLoggingIn}
        isPlaying={isPlaying}
        onAddNetEaseTrack={handleAddNetEaseTrack}
        onDeleteTrack={handleDeleteTrack}
      />

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        overlayOpacity={overlayOpacity}
        setOverlayOpacity={setOverlayOpacity}
        assistantType={assistantType}
        setAssistantType={setAssistantType}
        writerTheme={writerTheme}
        setWriterTheme={setWriterTheme}
      />

      <ChatDialog 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        assistantType={assistantType}
      />

      <FloatingAssistant 
        isVisible={!isChatOpen} 
        onClick={() => setIsChatOpen(true)} 
        type={assistantType}
      />

      {/* Subtle vignette */}
      <div className="pointer-events-none fixed inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
    </div>
  );
}
