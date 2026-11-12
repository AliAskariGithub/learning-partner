'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Play, Pause, RotateCcw, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeroVideoPreviewProps {
  className?: string;
  videoId?: string;
}

export function HeroVideoPreview({
  className,
  videoId = 'sf7d_-CGLaw',
}: HeroVideoPreviewProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Helper to post commands to YouTube iframe API
  const postCommand = useCallback((func: string, args: unknown[] = []) => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({
          event: 'command',
          func,
          args,
        }),
        '*'
      );
    }
  }, []);

  // Close three-dot menu on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  // Listen for YouTube IFrame state changes (continuous looping guarantee)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        // YouTube event info: 0 = ENDED, 1 = PLAYING, 2 = PAUSED
        if (data?.event === 'onStateChange') {
          if (data.info === 0) {
            // Video ended: loop continuously from 0
            postCommand('seekTo', [0, true]);
            postCommand('playVideo', []);
            setIsPlaying(true);
          } else if (data.info === 1) {
            setIsPlaying(true);
          } else if (data.info === 2) {
            setIsPlaying(false);
          }
        }
      } catch {
        // Ignore non-JSON postMessages from other extensions or scripts
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [postCommand]);

  // Toggle Mute / Voice state
  const handleToggleSound = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (isMuted) {
      postCommand('unMute', []);
      postCommand('setVolume', [100]);
      setIsMuted(false);
    } else {
      postCommand('mute', []);
      setIsMuted(true);
    }
    setMenuOpen(false);
  };

  // Toggle Play / Pause state
  const handleTogglePlay = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (isPlaying) {
      postCommand('pauseVideo', []);
      setIsPlaying(false);
    } else {
      postCommand('playVideo', []);
      setIsPlaying(true);
    }
    setMenuOpen(false);
  };

  // Restart video from beginning
  const handleRestart = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    postCommand('seekTo', [0, true]);
    postCommand('playVideo', []);
    setIsPlaying(true);
    setMenuOpen(false);
  };

  // Construct clean YouTube embed URL without YouTube UI
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&playsinline=1&enablejsapi=1&fs=0`;

  return (
    <div className={cn('relative w-full', className)}>
      {/* Ambient background glow radiating from behind the video */}
      <div className="absolute -inset-1.5 sm:-inset-3 bg-brand-500/20 blur-3xl rounded-3xl -z-10 pointer-events-none opacity-60" />

      {/* ── Main Frame: Video in the Background with Floating Window Chrome ── */}
      <div
        className={cn(
          'group relative w-full aspect-video rounded-2xl border border-zinc-800/90 bg-black shadow-2xl overflow-hidden transition-all duration-300 hover:border-brand-500/40 select-none cursor-pointer',
          'shadow-[inset_0_0_2px_2px_rgba(255,255,255,0.04),0px_10px_40px_-5px_rgba(0,0,0,0.85)]'
        )}
        onClick={handleTogglePlay}
        role="button"
        tabIndex={0}
        aria-label={isPlaying ? 'Pause video' : 'Play video'}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            handleTogglePlay();
          }
        }}
      >
        {/*
          VIDEO PLAYING DIRECTLY IN THE BACKGROUND:
          Edge-to-edge, scaled 122% to completely crop out YouTube title banner and watermarks.
          pointer-events-none ensures zero hover or click interference from YouTube.
        */}
        <div className="absolute inset-0 overflow-hidden flex items-center justify-center pointer-events-none">
          <iframe
            ref={iframeRef}
            id="hero-youtube-iframe"
            title="Learning Partner Video Walkthrough"
            src={embedUrl}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[122%] h-[122%] pointer-events-none select-none border-0"
          />
        </div>

        {/* Ambient Vignette Border (blends video smoothly into dark frame) */}
        <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_25px_rgba(0,0,0,0.7)]" />

        {/* ── Floating Top Window Header Bar ── */}
        <div
          className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-4 sm:px-5 py-3 bg-gradient-to-b from-black/80 via-black/45 to-transparent select-none"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Left: macOS dots & title */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="w-3 h-3 rounded-full bg-[#ff5f56] opacity-85" />
              <div className="w-3 h-3 rounded-full bg-[#ffbd2e] opacity-85" />
              <div className="w-3 h-3 rounded-full bg-[#27c93f] opacity-85" />
            </div>
            <span className="ml-2 text-xs sm:text-sm font-display font-medium text-zinc-200 truncate drop-shadow-sm">
              Learning Partner — Live Product Walkthrough
            </span>
          </div>

          {/* Right: Three-Dot Menu (Groups Pause, Restart, and Sound into ONE button) */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className={cn(
                'p-1.5 rounded-xl border backdrop-blur-md transition-all cursor-pointer shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                menuOpen
                  ? 'bg-brand-600 text-white border-brand-400/50'
                  : 'bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-white border-zinc-700/60'
              )}
              aria-label="Video options menu"
              aria-expanded={menuOpen}
              title="Options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.95 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 top-full mt-2 w-48 rounded-xl bg-zinc-900/95 border border-zinc-700/80 backdrop-blur-xl p-1.5 shadow-2xl z-50 text-xs font-display"
                >
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-zinc-200 hover:text-white hover:bg-zinc-800/80 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      {isPlaying ? (
                        <Pause className="w-4 h-4 text-brand-400" />
                      ) : (
                        <Play className="w-4 h-4 text-brand-400" />
                      )}
                      <span>{isPlaying ? 'Pause Video' : 'Play Video'}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleSound}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-zinc-200 hover:text-white hover:bg-zinc-800/80 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      {isMuted ? (
                        <Volume2 className="w-4 h-4 text-zinc-300" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-brand-400" />
                      )}
                      <span>{isMuted ? 'Unmute Sound' : 'Mute Sound'}</span>
                    </span>
                    <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400">
                      {isMuted ? 'Muted' : 'On'}
                    </span>
                  </button>

                  <div className="my-1 border-t border-zinc-800" />

                  <button
                    type="button"
                    onClick={handleRestart}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-zinc-200 hover:text-white hover:bg-zinc-800/80 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 text-zinc-300" />
                    <span>Restart Video</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Center Pause Indicator (shown when paused) */}
        <AnimatePresence>
          {!isPlaying && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-xs pointer-events-none z-10"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-brand-600/90 text-white flex items-center justify-center shadow-xl shadow-brand-600/40 border border-brand-400/40">
                <Play className="w-8 h-8 sm:w-10 sm:h-10 ml-1 text-white" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default HeroVideoPreview;
