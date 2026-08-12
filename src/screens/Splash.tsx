import React, { useState, useEffect, useRef } from 'react';
import { AppScreen } from '../components/AppScreen';

interface SplashProps {
  onEnter: () => void;
}

export const Splash: React.FC<SplashProps & { 
  onUnauth: () => void; 
  onAuth: () => void; 
  onLocked: () => void;
}> = ({ onEnter }) => {
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasTriggeredRef = useRef(false);
  const fallbackTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleFinish = () => {
    if (!hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      onEnter();
    }
  };

  useEffect(() => {
    // Backup timer only if video is not loaded / video fails
    fallbackTimerRef.current = setTimeout(() => {
      if (!videoLoaded) {
        handleFinish();
      }
    }, 3500);

    return () => {
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    };
  }, [videoLoaded]);

  return (
    <AppScreen screenName="splash" className="bg-white overflow-hidden relative cursor-pointer">
      <div 
        onClick={handleFinish} 
        className="relative w-full h-full flex items-center justify-center overflow-hidden select-none"
      >
        {/* HTML5 Video Layer */}
        {!videoError && (
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            onLoadedData={() => setVideoLoaded(true)}
            onEnded={handleFinish}
            onError={() => setVideoError(true)}
            className="absolute inset-0 w-full h-full object-cover z-20"
          >
            <source src="/splash.mp4" type="video/mp4" />
            <source src="/splash.MP4" type="video/mp4" />
            <source src="/splash.mov" type="video/quicktime" />
            <source src="/splash.MOV" type="video/quicktime" />
            <source src="/splash.webm" type="video/webm" />
            <source src="/assets/splash.mp4" type="video/mp4" />
          </video>
        )}

        {/* High-Fidelity Paper Tear Animation Fallback */}
        <div className="absolute inset-0 z-10 bg-white flex items-center justify-center">
          {/* Revealed Base Layer (White Background with Cursive NoteBox Logo) */}
          <div className="flex flex-col items-center justify-center p-6 text-center select-none">
            <h1 
              style={{ fontFamily: '"Dancing Script", "Great Vibes", "Playfair Display", Georgia, serif' }}
              className="text-6xl font-bold text-[#2E2A28] tracking-tight transform -rotate-1 select-none"
            >
              NoteBox
            </h1>
          </div>

          {/* Top Layer: Pink Textured Paper Sheet Peeling Open */}
          <div 
            className="absolute inset-0 z-10 transition-all duration-1000 ease-out origin-bottom-left"
            style={{
              background: 'linear-gradient(135deg, #C28482 0%, #C88E8C 40%, #B77B79 100%)',
              animation: 'tearAnimation 2.2s cubic-bezier(0.4, 0, 0.2, 1) forwards'
            }}
          >
            {/* Paper Texture Overlay */}
            <div 
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#000 0.75px, transparent 0.75px)',
                backgroundSize: '12px 12px'
              }}
            />

            {/* Torn Edge Shadow Effect */}
            <div className="absolute top-0 right-0 w-full h-full pointer-events-none shadow-[inset_-20px_20px_40px_rgba(0,0,0,0.2)]" />
          </div>
        </div>

        {/* Subtle Tap to Continue Indicator */}
        <div className="absolute bottom-6 z-30 pointer-events-none opacity-40 text-[11px] font-syne font-semibold uppercase tracking-widest text-[#6F6763]">
          Tap anywhere to skip
        </div>
      </div>

      <style>{`
        @keyframes tearAnimation {
          0% {
            clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
          }
          30% {
            clip-path: polygon(0 0, 100% 0, 100% 40%, 40% 100%, 0 100%);
          }
          65% {
            clip-path: polygon(0 0, 70% 0, 100% 0, 10% 90%, 0 100%);
          }
          100% {
            clip-path: polygon(0 0, 0 0, 0 0, 0 0);
          }
        }
      `}</style>
    </AppScreen>
  );
};
