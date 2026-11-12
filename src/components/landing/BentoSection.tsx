'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  FileText,
  Sparkles,
  BookOpen,
  GitMerge,
  Users,
  MousePointer2,
  Lock,
  ArrowRight,
  Headphones,
  CheckCircle2,
} from 'lucide-react';
import { SecurityIcon } from './SecurityIcon';

const avatars = [
  {
    src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    name: 'Elena',
  },
  {
    src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    name: 'Marcus',
  },
  {
    src: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80',
    name: 'Sarah',
  },
  {
    src: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=120&auto=format&fit=crop&q=80',
    name: 'Amara',
  },
];

interface BentoSectionProps {
  className?: string;
}

const bentoCardClass = cn(
  'group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-zinc-900/85 p-5 sm:p-6 lg:p-7 duration-300 antialiased border border-zinc-800/80',
  'shadow-[inset_0_0_2px_2px_rgba(255,255,255,0.03),inset_0_0_0_1px_rgba(255,255,255,0.06),0px_0px_0px_1px_rgba(255,255,255,0.04),0px_1px_2px_-1px_rgba(0,0,0,0.5),0px_2px_4px_0px_rgba(0,0,0,0.4)]',
  'hover:border-brand-500/40 transition-all font-sans'
);

export function BentoSection({ className }: BentoSectionProps) {
  const [hoveredCard, setHoveredCard] = React.useState<number | null>(null);

  return (
    <section
      id="bento-section"
      className={cn(
        'bg-background flex h-full w-full flex-col items-center justify-center px-4 py-16 sm:py-24 font-sans antialiased border-t border-border relative z-10',
        className
      )}
    >
      <div className="flex w-full max-w-5xl flex-col gap-6 sm:gap-8">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center space-y-3 mb-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-950/80 border border-brand-700/60 text-brand-300 text-xs font-display font-semibold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            <span>Built for Grounded Research</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
            Accurate answers from your sources.{' '}
            <span className="text-brand-400">
              Zero hallucinations.
            </span>
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base max-w-2xl leading-relaxed font-serif">
            Upload lecture slides, textbooks, or research papers. Get exact citations, interactive study guides, and 2-host audio deep dives.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3">
          {/* Top Left Card (2 columns): Automated Source Grounding Workflow */}
          <div
            className={cn(
              bentoCardClass,
              'flex min-h-[380px] flex-col md:col-span-2'
            )}
            onMouseEnter={() => setHoveredCard(1)}
            onMouseLeave={() => setHoveredCard(null)}
          >
            {/* Mockup UI at the top */}
            <div className="relative mb-6 sm:mb-8 flex flex-1 items-start justify-center overflow-visible">
              <motion.div
                className="bg-zinc-950/90 border-zinc-800 relative flex w-full max-w-md -translate-y-4 flex-col rounded-2xl border p-4 shadow-xl z-20"
                initial={{ marginBottom: 0 }}
                animate={hoveredCard === 1 ? { marginBottom: -40 } : { marginBottom: 0 }}
                transition={{ duration: 0.4, delay: hoveredCard === 1 ? 1.3 : 0, ease: 'easeInOut' }}
              >
                {/* Workflow Node 1 */}
                <motion.div
                  className="bg-zinc-900/95 relative flex items-center gap-3 rounded-xl border border-zinc-800 p-3 shadow-sm z-10"
                  initial={{ opacity: 1, y: 0 }}
                >
                  <div className="flex size-8 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400 shadow-sm shrink-0">
                    <FileText className="size-4" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-foreground text-xs font-bold font-display">
                      1. Ingest Raw Sources
                    </span>
                    <span className="text-muted-foreground text-[11px] truncate">
                      Lecture PDFs, Arxiv papers, DOCX, Markdown
                    </span>
                  </div>
                </motion.div>

                {/* Connector 1 */}
                <div className="relative mx-auto h-5 w-px z-0">
                  <div className="absolute inset-0 w-full bg-zinc-800" />
                  <motion.div
                    className="absolute top-0 w-full bg-sky-500"
                    initial={{ height: '0%' }}
                    animate={hoveredCard === 1 ? { height: '100%' } : { height: '0%' }}
                    transition={{ duration: 0.3, delay: hoveredCard === 1 ? 0.1 : 0, ease: 'linear' }}
                  />
                </div>

                {/* Workflow Node 2 */}
                <motion.div
                  className="bg-zinc-900/95 relative flex items-center gap-3 rounded-xl border border-zinc-800 p-3 shadow-sm z-10"
                  initial={{ opacity: 0.6, scale: 0.98 }}
                  animate={hoveredCard === 1 ? { opacity: 1, scale: 1 } : { opacity: 0.6, scale: 0.98 }}
                  transition={{ duration: 0.4, delay: hoveredCard === 1 ? 0.4 : 0 }}
                >
                  <div className="flex size-8 items-center justify-center rounded-lg bg-brand-500/20 text-brand-400 shadow-sm shrink-0">
                    <Sparkles className="size-4" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-foreground text-xs font-bold font-display">
                      2. Strict Grounding Engine
                    </span>
                    <span className="text-muted-foreground text-[11px] truncate">
                      Verifiable citation chips [1] [2] with page links
                    </span>
                  </div>
                </motion.div>

                {/* Connector 2 */}
                <div className="relative mx-auto h-5 w-px z-0">
                  <div className="absolute inset-0 w-full bg-zinc-800" />
                  <motion.div
                    className="absolute top-0 w-full bg-brand-500"
                    initial={{ height: '0%' }}
                    animate={hoveredCard === 1 ? { height: '100%' } : { height: '0%' }}
                    transition={{ duration: 0.3, delay: hoveredCard === 1 ? 0.7 : 0, ease: 'linear' }}
                  />
                </div>

                {/* Workflow Node 3 */}
                <motion.div
                  className="bg-zinc-900/95 relative flex items-center gap-3 rounded-xl border border-zinc-800 p-3 shadow-sm z-10"
                  initial={{ opacity: 0.6, scale: 0.98 }}
                  animate={hoveredCard === 1 ? { opacity: 1, scale: 1 } : { opacity: 0.6, scale: 0.98 }}
                  transition={{ duration: 0.4, delay: hoveredCard === 1 ? 1.0 : 0 }}
                >
                  <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 shadow-sm shrink-0">
                    <BookOpen className="size-4" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-foreground text-xs font-bold font-display">
                      3. Synthesized Studio Mastery
                    </span>
                    <span className="text-muted-foreground text-[11px] truncate">
                      Active recall quizzes, flashcards, concept mind maps
                    </span>
                  </div>
                </motion.div>

                {/* Sliding Bonus Panel */}
                <motion.div
                  className="overflow-hidden rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/25"
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={
                    hoveredCard === 1
                      ? { height: 36, opacity: 1, marginTop: 8 }
                      : { height: 0, opacity: 0, marginTop: 0 }
                  }
                  transition={{ duration: 0.4, delay: hoveredCard === 1 ? 1.3 : 0, ease: 'easeInOut' }}
                >
                  <div className="flex items-center justify-between w-full h-full px-3">
                    <motion.div
                      className="flex items-center gap-2"
                      initial={{ opacity: 0, x: -10 }}
                      animate={hoveredCard === 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                      transition={{ duration: 0.3, delay: hoveredCard === 1 ? 1.6 : 0 }}
                    >
                      <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0" />
                      <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wide">
                        Strict Grounding Active
                      </span>
                    </motion.div>

                    <motion.div
                      className="px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/30 rounded text-[9px] font-bold text-emerald-300 font-mono"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={hoveredCard === 1 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
                      transition={{ type: 'spring', delay: hoveredCard === 1 ? 1.8 : 0 }}
                    >
                      0 HALLUCINATIONS
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {/* Bottom Text */}
            <div className="relative z-10 flex flex-col gap-1.5 pt-2">
              <h3 className="text-foreground flex items-center gap-2 text-xl sm:text-2xl font-bold font-display">
                Automated source grounding{' '}
                <GitMerge className="size-5 sm:size-6 text-brand-400" />
              </h3>
              <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed max-w-lg font-serif">
                Upload raw lecture slides, textbooks, or Arxiv PDFs. Learning Partner extracts citation-backed answers without writing a single manual prompt.
              </p>
            </div>
          </div>

          {/* Top Right Card (1 column): Zero-Knowledge Security */}
          <div
            className={cn(
              bentoCardClass,
              'min-h-[380px] flex-col justify-between p-0 md:col-span-1 md:p-0'
            )}
            onMouseEnter={() => setHoveredCard(2)}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div className="relative z-10 flex flex-col gap-1.5 p-5 lg:p-7 pb-0">
              <h3 className="text-foreground flex items-center gap-2 text-xl sm:text-2xl font-bold font-display">
                Zero-knowledge security
              </h3>
              <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed font-serif">
                AES-256-GCM encryption with per-user Neon Postgres isolation. Your keys and documents never leak.
              </p>
            </div>

            <div className="relative flex w-full flex-1 items-center justify-center overflow-hidden min-h-[220px]">
              <svg width="0" height="0" className="absolute">
                <defs>
                  <linearGradient id="shield-bento-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#22c55e" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="1" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Background Grid Pattern */}
              <div
                className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px]"
                style={{
                  maskImage: 'radial-gradient(ellipse 65% 65% at center, white 30%, transparent 100%)',
                  WebkitMaskImage: 'radial-gradient(ellipse 65% 65% at center, white 30%, transparent 100%)',
                }}
              />

              {/* Background Cross Lines */}
              <div
                className="bg-emerald-500/25 absolute top-1/2 right-0 left-0 h-px -translate-y-1/2"
                style={{
                  maskImage: 'linear-gradient(to right, transparent, white 50%, transparent)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent, white 50%, transparent)',
                }}
              />
              <div
                className="bg-emerald-500/25 absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2"
                style={{
                  maskImage: 'linear-gradient(to bottom, transparent, white 50%, transparent)',
                  WebkitMaskImage: 'linear-gradient(to bottom, transparent, white 50%, transparent)',
                }}
              />

              {/* Animated Beams on Hover */}
              <div
                className="absolute top-1/2 right-0 left-0 h-px -translate-y-1/2 overflow-hidden"
                style={{
                  maskImage: 'linear-gradient(to right, transparent, white 50%, transparent)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent, white 50%, transparent)',
                }}
              >
                {/* Left to Right */}
                <motion.div
                  className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-emerald-400 to-transparent"
                  initial={{ left: '-50%' }}
                  animate={hoveredCard === 2 ? { left: '100%' } : { left: '-50%' }}
                  transition={{ duration: 2, ease: 'linear', repeat: hoveredCard === 2 ? Infinity : 0 }}
                />
                {/* Right to Left */}
                <motion.div
                  className="absolute inset-y-0 w-1/2 bg-gradient-to-l from-transparent via-emerald-400 to-transparent"
                  initial={{ right: '-50%' }}
                  animate={hoveredCard === 2 ? { right: '100%' } : { right: '-50%' }}
                  transition={{ duration: 2.4, ease: 'linear', repeat: hoveredCard === 2 ? Infinity : 0, delay: 0.5 }}
                />
              </div>

              <div
                className="absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 overflow-hidden"
                style={{
                  maskImage: 'linear-gradient(to bottom, transparent, white 50%, transparent)',
                  WebkitMaskImage: 'linear-gradient(to bottom, transparent, white 50%, transparent)',
                }}
              >
                {/* Top to Bottom */}
                <motion.div
                  className="absolute inset-x-0 h-1/2 bg-gradient-to-b from-transparent via-emerald-400 to-transparent"
                  initial={{ top: '-50%' }}
                  animate={hoveredCard === 2 ? { top: '100%' } : { top: '-50%' }}
                  transition={{ duration: 2.2, ease: 'linear', repeat: hoveredCard === 2 ? Infinity : 0, delay: 0.2 }}
                />
                {/* Bottom to Top */}
                <motion.div
                  className="absolute inset-x-0 h-1/2 bg-gradient-to-t from-transparent via-emerald-400 to-transparent"
                  initial={{ bottom: '-50%' }}
                  animate={hoveredCard === 2 ? { bottom: '100%' } : { bottom: '-50%' }}
                  transition={{ duration: 1.8, ease: 'linear', repeat: hoveredCard === 2 ? Infinity : 0, delay: 0.8 }}
                />
              </div>

              {/* Shield & Lock Visual */}
              <div className="relative z-10 flex scale-[0.85] items-center justify-center transition-transform duration-500 ease-out group-hover:scale-95">
                <div className="w-36 h-44 text-emerald-400/90 drop-shadow-[0_12px_28px_rgba(16,185,129,0.35)]">
                  <SecurityIcon fill="url(#shield-bento-grad)" />
                </div>
                <div className="absolute top-[48%] -translate-y-1/2 flex items-center justify-center w-12 h-12 rounded-xl bg-zinc-950/80 border border-emerald-400/50 text-emerald-300 shadow-lg backdrop-blur-xs">
                  <Lock className="w-6 h-6" />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Card (Full Width 3 cols): 2-Host Audio Discussions & Collaborative Study */}
          <div
            className={cn(
              bentoCardClass,
              'min-h-[300px] flex-col items-stretch gap-6 sm:gap-8 p-0! md:col-span-3 md:flex-row'
            )}
            onMouseEnter={() => setHoveredCard(3)}
            onMouseLeave={() => setHoveredCard(null)}
          >
            {/* Left Content Column */}
            <div className="relative z-10 flex flex-1 flex-col items-start justify-center gap-3 p-6 sm:p-7 md:p-8">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 text-xs font-display font-medium">
                <Headphones className="size-3.5" />
                <span>Dual-Host Conversational Audio</span>
              </div>
              <h3 className="text-foreground flex items-center gap-2 text-2xl sm:text-3xl font-bold font-display">
                Real-time study &amp; audio studio{' '}
                <Users className="size-6 text-sky-400 shrink-0" />
              </h3>
              <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed max-w-lg font-serif">
                Turn dense 60-page research papers into natural 2-host audio podcast discussions with Alex &amp; Jordan, or collaborate live on shared study notebooks.
              </p>
              <div className="pt-2">
                <Link
                  href="/sign-up"
                  className="inline-flex items-center gap-2 bg-foreground text-background rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold font-display shadow-lg hover:opacity-90 active:scale-[0.97] transition-all cursor-pointer"
                >
                  <span>Start Learning Free</span>
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>

            {/* Right Interactive Mockup Column */}
            <div className="relative flex min-h-[260px] w-full flex-1 items-end justify-end overflow-visible rounded-br-2xl pt-4 md:pt-8 pr-4 md:pr-6">
              <div className="relative flex w-[105%] sm:w-full flex-col transition-transform duration-500 ease-out">
                {/* Avatar Stack with Actual Researchers / Students */}
                <div className="relative z-20 mb-3 flex items-center -space-x-2.5 pl-2">
                  {avatars.map((avatar, idx) => (
                    <img
                      key={idx}
                      src={avatar.src}
                      alt={avatar.name}
                      className="border-zinc-950 size-9 rounded-full border-2 object-cover shadow-sm transition-transform duration-300 hover:scale-110"
                    />
                  ))}
                  <div className="border-zinc-950 bg-zinc-800 text-zinc-300 flex size-9 items-center justify-center rounded-full border-2 text-[11px] font-bold shadow-sm font-display">
                    +12
                  </div>
                </div>

                {/* Mockup Interactive Study Document */}
                <div className="bg-zinc-950 border-zinc-800 relative flex min-h-[200px] w-full flex-col gap-3.5 overflow-hidden rounded-tl-2xl border-t border-l p-4 sm:p-5 pt-6 shadow-xl">
                  {/* Mock Study Guide Header */}
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
                    <div className="flex items-center gap-2">
                      <div className="size-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-xs font-display font-semibold text-zinc-300">
                        Distributed Systems Study Guide.pdf
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500">Auto-saved</span>
                  </div>

                  {/* Mock Document Content Bars with Fluid Width Animation */}
                  <motion.div
                    className="bg-zinc-800/90 h-4 rounded-md"
                    initial={{ width: '75%' }}
                    animate={hoveredCard === 3 ? { width: '84%' } : { width: '75%' }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                  />
                  <motion.div
                    className="bg-zinc-850 h-3 rounded-md"
                    initial={{ width: '100%' }}
                    animate={hoveredCard === 3 ? { width: '92%' } : { width: '100%' }}
                    transition={{ duration: 0.7, delay: 0.075, ease: 'easeOut' }}
                  />
                  <motion.div
                    className="bg-zinc-850 h-3 rounded-md"
                    initial={{ width: '82%' }}
                    animate={hoveredCard === 3 ? { width: '88%' } : { width: '82%' }}
                    transition={{ duration: 0.7, delay: 0.1, ease: 'easeOut' }}
                  />

                  {/* Cursor 1: Alex (Host) */}
                  <motion.div
                    className="absolute top-16 left-[22%] z-20 flex flex-col items-start drop-shadow-md pointer-events-none"
                    initial={{ x: 0, y: 0 }}
                    animate={hoveredCard === 3 ? { x: 34, y: 14 } : { x: 0, y: 0 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                  >
                    <MousePointer2 className="size-4 -rotate-12 fill-rose-500 text-rose-500" />
                    <div className="mt-0.5 ml-2 rounded-md rounded-tl-none bg-rose-500 px-1.5 py-0.5 text-[9px] font-bold text-white font-display">
                      Alex (Host)
                    </div>
                  </motion.div>

                  <motion.div
                    className="bg-zinc-850 h-3 rounded-md"
                    initial={{ width: '90%' }}
                    animate={hoveredCard === 3 ? { width: '86%' } : { width: '90%' }}
                    transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}
                  />

                  {/* Cursor 2: Jordan (Host) */}
                  <motion.div
                    className="absolute right-[24%] bottom-8 z-20 flex flex-col items-start drop-shadow-md pointer-events-none"
                    initial={{ x: 0, y: 0 }}
                    animate={hoveredCard === 3 ? { x: -28, y: -16 } : { x: 0, y: 0 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                  >
                    <MousePointer2 className="size-4 -rotate-12 fill-sky-500 text-sky-500" />
                    <div className="mt-0.5 ml-2 rounded-md rounded-tl-none bg-sky-500 px-1.5 py-0.5 text-[9px] font-bold text-white font-display">
                      Jordan (Host)
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BentoSection;

