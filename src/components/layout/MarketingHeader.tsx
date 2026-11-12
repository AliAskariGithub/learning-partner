'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Layers,
  HelpCircle,
  Headphones,
  ArrowUpRight,
  Menu,
  X,
  ChevronDown,
  BookOpen,
  ShieldCheck,
  GraduationCap,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { ThemeToggle } from '@/components/ThemeToggle';
import { siteConfig } from '@/config/site';

const megaMenuVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.03,
      delayChildren: 0.01,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.16,
      ease: 'easeIn',
    },
  },
};

const columnVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

const mobileOverlayVariants = {
  hidden: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.18,
      ease: [0.32, 0.72, 0, 1],
    },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.035,
      delayChildren: 0.04,
    },
  },
};

const mobileItemVariants = {
  hidden: {
    opacity: 0,
    y: 10,
    transition: { duration: 0.15 },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export function MarketingHeader({ isLoggedIn = false }: { isLoggedIn?: boolean }) {
  const pathname = usePathname();
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSolutionsExpanded, setMobileSolutionsExpanded] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const navContainerRef = useRef<HTMLDivElement>(null);
  const leaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Mount detection for safe React Portal
  useEffect(() => {
    setMounted(true);
  }, []);

  // Helper to open solutions menu smoothly and clear any pending close timer
  const handleSolutionsOpen = () => {
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
    setSolutionsOpen(true);
  };

  // Helper to close solutions menu (graceful debounce by default, or immediate)
  const handleSolutionsClose = (immediate = false) => {
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
    if (immediate) {
      setSolutionsOpen(false);
      return;
    }
    leaveTimeoutRef.current = setTimeout(() => {
      setSolutionsOpen(false);
    }, 180);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (leaveTimeoutRef.current) {
        clearTimeout(leaveTimeoutRef.current);
      }
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    handleSolutionsClose(true);
    setMobileMenuOpen(false);
    setHoveredNav(null);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [mobileMenuOpen]);

  // Auto-close mobile menu on desktop breakpoint resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        handleSolutionsClose(true);
      }
    }

    if (solutionsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [solutionsOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        handleSolutionsClose(true);
        setMobileMenuOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <header
        ref={navContainerRef}
        className={`sticky top-0 z-[70] w-full border-b border-border transition-colors ${
          solutionsOpen
            ? 'bg-[#191919] dark:bg-[#191919] [data-theme=light]:bg-white'
            : 'bg-surface/95 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* ── Left: Logo & Desktop Navigation ── */}
          <div className="flex items-center gap-8">
            {/* Brand Logo */}
            <Link
              href="/"
              onClick={() => {
                handleSolutionsClose(true);
                setMobileMenuOpen(false);
                setHoveredNav(null);
              }}
              onMouseEnter={() => {
                handleSolutionsClose(true);
                setHoveredNav(null);
              }}
              className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg cursor-pointer shrink-0"
              title={`${siteConfig.name} — Return to home`}
            >
              <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center font-display font-extrabold text-white text-xs shadow-md shadow-brand-600/30 shrink-0 group-hover:scale-105 transition-transform">
                LP
              </div>
              <span className="font-display font-bold text-base sm:text-lg text-foreground tracking-tight whitespace-nowrap group-hover:text-brand-400 transition-colors">
                {siteConfig.name}
              </span>
            </Link>

            {/* Desktop Navigation Menu Links with Directional Sliding Pill Hover */}
            <nav
              onMouseLeave={() => setHoveredNav(null)}
              className="hidden lg:flex items-center gap-1 font-display text-xs sm:text-sm relative"
            >
              <Link
                href="/features"
                onMouseEnter={() => {
                  setHoveredNav('features');
                  handleSolutionsClose(true);
                }}
                className={`relative rounded-xl px-3 py-1.5 font-medium transition-colors ${
                  pathname === '/features'
                    ? !hoveredNav ? 'bg-brand-500/10 text-brand-400' : 'text-brand-400'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {hoveredNav === 'features' && (
                  <motion.div
                    layoutId="nav-sliding-pill"
                    className="absolute inset-0 rounded-xl bg-surface-raised border border-border/40 z-0 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <span className="relative z-10">Features</span>
              </Link>

              <Link
                href="/how-it-works"
                onMouseEnter={() => {
                  setHoveredNav('how-it-works');
                  handleSolutionsClose(true);
                }}
                className={`relative rounded-xl px-3 py-1.5 font-medium transition-colors ${
                  pathname === '/how-it-works'
                    ? !hoveredNav ? 'bg-brand-500/10 text-brand-400' : 'text-brand-400'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {hoveredNav === 'how-it-works' && (
                  <motion.div
                    layoutId="nav-sliding-pill"
                    className="absolute inset-0 rounded-xl bg-surface-raised border border-border/40 z-0 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <span className="relative z-10">How It Works</span>
              </Link>

              {/* Mega Menu Trigger: Solutions with Automatic Hover & Smooth Bridge */}
              <div
                className="relative py-2"
                onMouseEnter={() => {
                  setHoveredNav('solutions');
                  handleSolutionsOpen();
                }}
                onMouseLeave={() => handleSolutionsClose(false)}
              >
                <button
                  type="button"
                  onClick={() => setSolutionsOpen((prev) => !prev)}
                  onFocus={() => {
                    setHoveredNav('solutions');
                    handleSolutionsOpen();
                  }}
                  aria-expanded={solutionsOpen}
                  aria-haspopup="true"
                  className={`relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-medium transition-all duration-200 cursor-pointer ${
                    solutionsOpen || pathname.startsWith('/use-cases')
                      ? 'text-brand-400'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {hoveredNav === 'solutions' && (
                    <motion.div
                      layoutId="nav-sliding-pill"
                      className="absolute inset-0 rounded-xl bg-surface-raised border border-border/40 z-0 pointer-events-none"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">Solutions</span>
                  <ChevronDown
                    className={`relative z-10 w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      solutionsOpen ? 'rotate-180 text-brand-400' : 'text-muted-foreground'
                    }`}
                  />
                </button>
                {/* Invisible hover bridge to eliminate gap between trigger button and menu border */}
                <div className="absolute top-full left-0 right-0 h-4 pointer-events-auto" />
              </div>

              <Link
                href="/pricing"
                onMouseEnter={() => {
                  setHoveredNav('pricing');
                  handleSolutionsClose(true);
                }}
                className={`relative rounded-xl px-3 py-1.5 font-medium transition-colors ${
                  pathname === '/pricing'
                    ? !hoveredNav ? 'bg-brand-500/10 text-brand-400' : 'text-brand-400'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {hoveredNav === 'pricing' && (
                  <motion.div
                    layoutId="nav-sliding-pill"
                    className="absolute inset-0 rounded-xl bg-surface-raised border border-border/40 z-0 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <span className="relative z-10">Pricing</span>
              </Link>

              <Link
                href="/connect-ai"
                onMouseEnter={() => {
                  setHoveredNav('connect-ai');
                  handleSolutionsClose(true);
                }}
                className={`relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-medium transition-colors ${
                  pathname === '/connect-ai'
                    ? !hoveredNav ? 'bg-brand-500/10 text-brand-400' : 'text-brand-400'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {hoveredNav === 'connect-ai' && (
                  <motion.div
                    layoutId="nav-sliding-pill"
                    className="absolute inset-0 rounded-xl bg-surface-raised border border-border/40 z-0 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <span className="relative z-10">Connect AI</span>
                <span className="relative z-10 inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-mono font-semibold bg-brand-500/15 text-brand-400 border border-brand-500/30">
                  BYOK
                </span>
              </Link>
            </nav>
          </div>

          {/* ── Right: Theme Toggle & Auth Action Buttons ── */}
          <div
            className="hidden lg:flex items-center gap-3"
            onMouseEnter={() => {
              handleSolutionsClose(true);
              setHoveredNav(null);
            }}
          >
            <ThemeToggle side="bottom" />

            {isLoggedIn ? (
              <Link href="/app">
                <Button
                  variant="primary"
                  size="sm"
                  className="rounded-xl px-4 py-2 text-xs sm:text-sm font-display font-semibold whitespace-nowrap inline-flex items-center gap-1.5 shadow-sm"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/sign-in">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-xl px-3 py-2 text-xs sm:text-sm font-display font-medium text-muted-foreground hover:text-foreground"
                  >
                    Sign in
                  </Button>
                </Link>
                <Link href="/sign-up">
                  <Button
                    variant="primary"
                    size="sm"
                    className="rounded-xl px-4 py-2 text-xs sm:text-sm font-display font-semibold text-white whitespace-nowrap shadow-sm"
                  >
                    Get started
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* ── Mobile Hamburger Trigger ── */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle side="bottom" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-surface-raised transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="w-6 h-6 text-foreground" />
            </button>
          </div>
        </div>

        {/* ── Desktop Mega Menu: Solutions ── */}
        <AnimatePresence>
          {solutionsOpen && (
            <motion.div
              variants={megaMenuVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onMouseEnter={handleSolutionsOpen}
              onMouseLeave={() => handleSolutionsClose(false)}
              className="absolute inset-x-0 top-full w-full border-b border-border bg-[#191919] dark:bg-[#191919] [data-theme=light]:bg-white shadow-2xl shadow-black/70 dark:shadow-black/90 z-50 overflow-hidden"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-4 gap-6 divide-y md:divide-y-0 md:divide-x divide-border px-6 sm:px-8 py-8">
                {/* Column 1: Core Study Studio Spotlight */}
                <motion.div variants={columnVariants} className="flex flex-col pr-0 md:pr-4">
                  <div className="mb-3.5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h4 className="mb-1 text-sm font-bold font-display text-foreground">
                    Grounded Study Studio
                  </h4>
                  <p className="mb-4 text-xs font-sans leading-relaxed text-muted-foreground">
                    Grounded AI study partner that answers strictly from your uploaded sources with verifiable citation chips.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-auto">
                    <Link
                      href="/features"
                      onClick={() => handleSolutionsClose(true)}
                      className="inline-flex items-center gap-1.5 h-7 rounded-full px-3 text-[11px] font-display font-medium border border-border bg-surface-raised hover:border-brand-500/40 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Layers className="h-3 w-3 text-brand-400" />
                      <span>Chat &amp; Learn</span>
                    </Link>
                    <Link
                      href="/features"
                      onClick={() => handleSolutionsClose(true)}
                      className="inline-flex items-center gap-1.5 h-7 rounded-full px-3 text-[11px] font-display font-medium border border-border bg-surface-raised hover:border-brand-500/40 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <HelpCircle className="h-3 w-3 text-brand-400" />
                      <span>Active Quizzes</span>
                    </Link>
                    <Link
                      href="/features"
                      onClick={() => handleSolutionsClose(true)}
                      className="inline-flex items-center gap-1.5 h-7 rounded-full px-3 text-[11px] font-display font-medium border border-border bg-surface-raised hover:border-brand-500/40 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Headphones className="h-3 w-3 text-brand-400" />
                      <span>Voice Audio</span>
                    </Link>
                  </div>
                </motion.div>

                {/* Column 2: Study Use Cases */}
                <motion.div variants={columnVariants} className="flex flex-col gap-2.5 pt-4 md:pt-0 md:pl-6">
                  <h4 className="mb-1 text-xs font-bold font-display uppercase tracking-wider text-muted-foreground">
                    Use Cases
                  </h4>
                  <Link
                    href="/use-cases"
                    onClick={() => handleSolutionsClose(true)}
                    className="text-xs sm:text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Exam &amp; Board Prep
                  </Link>
                  <Link
                    href="/use-cases"
                    onClick={() => handleSolutionsClose(true)}
                    className="text-xs sm:text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Homework &amp; STEM Problems
                  </Link>
                  <Link
                    href="/use-cases"
                    onClick={() => handleSolutionsClose(true)}
                    className="text-xs sm:text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Commute Voice Podcasts
                  </Link>
                  <Link
                    href="/use-cases"
                    onClick={() => handleSolutionsClose(true)}
                    className="text-xs sm:text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Research &amp; Literature Review
                  </Link>
                </motion.div>

                {/* Column 3: Resources & Guides */}
                <motion.div variants={columnVariants} className="flex flex-col gap-2.5 pt-4 md:pt-0 md:pl-6">
                  <h4 className="mb-1 text-xs font-bold font-display uppercase tracking-wider text-muted-foreground">
                    Resources
                  </h4>
                  <Link
                    href="/help"
                    onClick={() => handleSolutionsClose(true)}
                    className="text-xs sm:text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Help Center &amp; Documentation
                  </Link>
                  <Link
                    href="/security"
                    onClick={() => handleSolutionsClose(true)}
                    className="text-xs sm:text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Security &amp; Encryption
                  </Link>
                  <Link
                    href="/faq"
                    onClick={() => handleSolutionsClose(true)}
                    className="text-xs sm:text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Frequently Asked Questions
                  </Link>
                  <Link
                    href="/connect-ai"
                    onClick={() => handleSolutionsClose(true)}
                    className="text-xs sm:text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Connect Your AI Guide
                  </Link>
                  <Link
                    href="/about"
                    onClick={() => handleSolutionsClose(true)}
                    className="text-xs sm:text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
                  >
                    About Learning Partner
                  </Link>
                </motion.div>

                {/* Column 4: Featured Spotlight Card */}
                <motion.div variants={columnVariants} className="flex flex-col pt-4 md:pt-0 md:pl-6">
                  <h4 className="mb-2 text-xs font-bold font-display uppercase tracking-wider text-muted-foreground">
                    Featured
                  </h4>
                  <Link
                    href="/connect-ai"
                    onClick={() => handleSolutionsClose(true)}
                    className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5 border border-brand-500/30 bg-brand-500/5 hover:border-brand-500/60 transition-all shadow-sm cursor-pointer"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1 mb-2 px-2 py-0.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-[10px] font-mono font-semibold">
                        Zero Lock-In BYOK
                      </span>
                      <h5 className="mb-1.5 text-sm font-bold font-display text-foreground group-hover:text-brand-400 transition-colors">
                        Bring Your Own Keys
                      </h5>
                      <p className="text-xs font-sans leading-relaxed text-muted-foreground">
                        Free tier with Google Gemini, OpenAI, Claude, or local models. Credentials stay encrypted with AES-256-GCM.
                      </p>
                    </div>

                    <div className="mt-4 flex items-center text-xs font-display font-semibold text-brand-400 group-hover:underline">
                      <span>Explore setup guide</span>
                      <ArrowUpRight className="ml-1 size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Desktop Solutions Backdrop Blur Overlay ── */}
      <AnimatePresence>
        {solutionsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={() => handleSolutionsClose(true)}
            className="fixed inset-0 top-16 z-[60] bg-black/60 backdrop-blur-md pointer-events-auto hidden lg:block"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* ── Mobile Navigation Fullscreen Overlay (Portaled Directly to Body) ── */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                variants={mobileOverlayVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="fixed inset-0 z-[100] lg:hidden bg-[#191919] text-foreground flex flex-col justify-between"
                style={{ backgroundColor: '#191919' }}
              >
                {/* 1. Mobile Menu Pinned Top Bar (Covers 0px to 64px Completely) */}
                <div className="flex h-16 items-center justify-between px-4 sm:px-6 border-b border-border bg-[#191919] shrink-0">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 group"
                    title={`${siteConfig.name} — Return to home`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center font-display font-extrabold text-white text-xs shadow-md shadow-brand-600/30 shrink-0">
                      LP
                    </div>
                    <span className="font-display font-bold text-base sm:text-lg text-foreground tracking-tight whitespace-nowrap">
                      {siteConfig.name}
                    </span>
                  </Link>

                  <div className="flex items-center gap-2">
                    <ThemeToggle side="bottom" />
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-surface-raised transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      aria-label="Close navigation menu"
                    >
                      <motion.div
                        initial={{ rotate: -90, scale: 0.8 }}
                        animate={{ rotate: 0, scale: 1 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <X className="w-6 h-6 text-foreground" />
                      </motion.div>
                    </button>
                  </div>
                </div>

                {/* 2. Scrollable Navigation Content (Smooth Stagger Cascade) */}
                <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 space-y-4">
                  <div className="flex flex-col space-y-1 font-display">
                    <motion.div variants={mobileItemVariants}>
                      <Link
                        href="/features"
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                          pathname === '/features'
                            ? 'bg-brand-500/15 text-brand-400'
                            : 'text-foreground hover:bg-surface-raised'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Sparkles className="w-4 h-4 text-brand-400" />
                          Features
                        </span>
                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      </Link>
                    </motion.div>

                    <motion.div variants={mobileItemVariants}>
                      <Link
                        href="/how-it-works"
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                          pathname === '/how-it-works'
                            ? 'bg-brand-500/15 text-brand-400'
                            : 'text-foreground hover:bg-surface-raised'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <BookOpen className="w-4 h-4 text-indigo-400" />
                          How It Works
                        </span>
                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      </Link>
                    </motion.div>

                    {/* Solutions Accordion */}
                    <motion.div variants={mobileItemVariants} className="rounded-xl overflow-hidden bg-surface/50 border border-border/40">
                      <button
                        type="button"
                        onClick={() => setMobileSolutionsExpanded(!mobileSolutionsExpanded)}
                        className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold text-foreground hover:bg-surface-raised transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          <Layers className="w-4 h-4 text-emerald-400" />
                          Solutions &amp; Use Cases
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-muted-foreground transition-transform duration-250 ease-out ${
                            mobileSolutionsExpanded ? 'rotate-180 text-brand-400' : ''
                          }`}
                        />
                      </button>

                      {mobileSolutionsExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="pl-11 pr-4 py-2 space-y-2 font-sans text-sm border-t border-border/40 bg-surface/30"
                        >
                          <Link
                            href="/use-cases"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            Exam &amp; Board Prep
                          </Link>
                          <Link
                            href="/use-cases"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            Homework &amp; STEM Problems
                          </Link>
                          <Link
                            href="/use-cases"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            Commute Voice Podcasts
                          </Link>
                          <Link
                            href="/use-cases"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            Research &amp; Literature Review
                          </Link>
                          <Link
                            href="/help"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            Help Center &amp; Guides
                          </Link>
                          <Link
                            href="/security"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            Security &amp; Encryption
                          </Link>
                          <Link
                            href="/faq"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            Frequently Asked Questions
                          </Link>
                          <Link
                            href="/about"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            About Learning Partner
                          </Link>
                        </motion.div>
                      )}
                    </motion.div>

                    <motion.div variants={mobileItemVariants}>
                      <Link
                        href="/pricing"
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                          pathname === '/pricing'
                            ? 'bg-brand-500/15 text-brand-400'
                            : 'text-foreground hover:bg-surface-raised'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <ShieldCheck className="w-4 h-4 text-amber-400" />
                          Pricing
                        </span>
                        <span className="text-xs font-mono font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                          $0 Free
                        </span>
                      </Link>
                    </motion.div>

                    <motion.div variants={mobileItemVariants}>
                      <Link
                        href="/connect-ai"
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                          pathname === '/connect-ai'
                            ? 'bg-brand-500/15 text-brand-400'
                            : 'text-foreground hover:bg-surface-raised'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <GraduationCap className="w-4 h-4 text-cyan-400" />
                          Connect AI
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-brand-500/15 text-brand-400 border border-brand-500/30">
                          BYOK
                        </span>
                      </Link>
                    </motion.div>
                  </div>
                </div>

                {/* 3. Mobile Menu Pinned Bottom Action Area */}
                <motion.div variants={mobileItemVariants} className="p-5 border-t border-border bg-[#1f1f1f] space-y-3 font-display shrink-0 pb-10">
                  {isLoggedIn ? (
                    <Link href="/app" onClick={() => setMobileMenuOpen(false)} className="block w-full">
                      <Button variant="primary" size="lg" className="w-full justify-center rounded-xl py-3 font-semibold shadow-md">
                        Open Workspace <ArrowRight className="w-4 h-4 ml-1.5" />
                      </Button>
                    </Link>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      <Link href="/sign-up" onClick={() => setMobileMenuOpen(false)} className="block w-full">
                        <Button variant="primary" size="lg" className="w-full justify-center rounded-xl py-3 text-white font-semibold shadow-md">
                          Get Started Free <ArrowRight className="w-4 h-4 ml-1.5" />
                        </Button>
                      </Link>
                      <Link href="/sign-in" onClick={() => setMobileMenuOpen(false)} className="block w-full">
                        <Button variant="secondary" size="lg" className="w-full justify-center rounded-xl py-3 font-medium text-muted-foreground hover:text-foreground">
                          Sign In
                        </Button>
                      </Link>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

export default MarketingHeader;
