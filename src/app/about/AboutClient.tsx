'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button, Card, Badge } from '@/components/ui';
import { siteConfig } from '@/config/site';
import {
  BookOpen,
  Cpu,
  BrainCircuit,
  ArrowRight,
  CheckCircle,
  FileCheck2,
  GraduationCap,
  Sparkles,
  Shield,
  Headphones,
} from 'lucide-react';

const sectionVariants = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.5, ease: 'easeOut' },
};

const cardItemVariants = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.4, ease: 'easeOut' },
};

export function AboutClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 1. Mission Section */}
      <motion.section {...sectionVariants} className="space-y-5">
        <Badge variant="neutral">Our Core Mission</Badge>
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Study with confidence. <span className="text-brand-400">Zero made-up facts.</span>
        </h2>
        <div className="space-y-4 text-sm sm:text-base text-muted-foreground leading-relaxed font-serif max-w-3xl">
          <p>
            Standard AI chatbots are built to be creative and agreeable. When you ask them about a tricky math formula, historical event, or medical fact, they often guess and invent convincing falsehoods (called hallucinations).
          </p>
          <p>
            We built <strong className="text-foreground font-semibold">Learning Partner</strong> with one simple rule: <span className="text-foreground font-medium">every single answer comes directly from your uploaded materials</span>. If your files do not have the answer, the AI tells you honestly instead of making things up.
          </p>
        </div>
      </motion.section>

      {/* 2. The Problems Learners Face */}
      <motion.section {...sectionVariants} className="space-y-6">
        <div className="space-y-2">
          <Badge variant="neutral">The Real Challenge</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Why Studying Today Feels Overwhelming
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <motion.div {...cardItemVariants}>
            <Card className="h-full p-6 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div>
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-4">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-base text-foreground mb-2">
                  Scattered Notes &amp; Slides
                </h3>
                <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                  You have 100-page slide decks, textbook chapters, PDFs, and classroom notes scattered everywhere. Finding the exact answer takes hours.
                </p>
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-6 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-base text-foreground mb-2">
                  Expensive Subscriptions
                </h3>
                <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                  Most study tools charge $20 or $30 every month, lock you into strict usage caps, and hide your own materials behind expensive paywalls.
                </p>
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-6 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div>
                <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center mb-4">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-base text-foreground mb-2">
                  Unreliable Chatbots
                </h3>
                <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                  Normal chatbots do not cite their sources. When they answer, you cannot tell if the information is accurate or completely made up.
                </p>
              </div>
            </Card>
          </motion.div>
        </div>
      </motion.section>

      {/* 3. What Makes Learning Partner Different */}
      <motion.section {...sectionVariants} className="space-y-6">
        <div className="space-y-2">
          <Badge variant="neutral">The Solution</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            What Makes Learning Partner Different
          </h2>
          <p className="font-serif text-sm sm:text-base text-muted-foreground">
            Designed from the ground up for honest, verifiable learning.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center shrink-0 mt-0.5 font-display font-bold text-sm">
              1
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-base text-foreground">
                Verifiable Page Citations
              </h3>
              <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                Every single claim links to your source text with a clickable badge <span className="text-brand-400 font-mono font-semibold">[1]</span>. Click it to view the exact page and sentence.
              </p>
            </div>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center shrink-0 mt-0.5 font-display font-bold text-sm">
              2
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-base text-foreground">
                3 Tailored Study Modes
              </h3>
              <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                Use <strong>Chat</strong> for quick answers, <strong>Learn</strong> for step-by-step guidance with photo uploads, or <strong>Quiz</strong> for interactive test prep with live scores.
              </p>
            </div>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center shrink-0 mt-0.5 font-display font-bold text-sm">
              3
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-base text-foreground">
                Smart Notebook Memory
              </h3>
              <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                Your notebook remembers what concepts you have already mastered and what topics need review, so you never have to repeat your background.
              </p>
            </div>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center shrink-0 mt-0.5 font-display font-bold text-sm">
              4
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-base text-foreground">
                Bring Your Own AI (100% Free)
              </h3>
              <p className="font-sans text-sm text-muted-foreground leading-relaxed">
                Connect Google Gemini for free with huge document memory, or bring OpenAI, Claude, or local Ollama. Zero platform fees and zero middleman markups.
              </p>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* 4. Who It Is For */}
      <motion.section {...sectionVariants} className="space-y-6">
        <div className="space-y-2">
          <Badge variant="neutral">For Every Learner</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Who Uses Learning Partner?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-display font-semibold text-sm text-foreground">College &amp; University Students</h4>
              <p className="font-sans text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                Cramming for finals from dense lecture slides, professor syllabi, and multi-chapter textbooks.
              </p>
            </div>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-display font-semibold text-sm text-foreground">STEM &amp; Medical Researchers</h4>
              <p className="font-sans text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                Reading academic papers and clinical studies where every fact must have an exact citation.
              </p>
            </div>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-display font-semibold text-sm text-foreground">Certification Candidates</h4>
              <p className="font-sans text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                Studying for the Bar, USMLE, CPA, CFA, or Cloud certifications with interactive quizzes.
              </p>
            </div>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-display font-semibold text-sm text-foreground">Lifelong Self-Learners</h4>
              <p className="font-sans text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                Tackling non-fiction books, history documents, or technical manuals at your own pace.
              </p>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* 5. Who Builds It */}
      <motion.section {...sectionVariants} className="p-6 sm:p-8 rounded-2xl bg-surface/80 border border-border space-y-3">
        <Badge variant="neutral">Open &amp; Transparent</Badge>
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Built for Learners, Not for Ad Networks
        </h2>
        <p className="font-serif text-sm sm:text-base text-muted-foreground leading-relaxed">
          Learning Partner is maintained by{' '}
          <strong className="text-foreground">{siteConfig.owner.displayName}</strong> as an independent open-source workspace. There are no advertising algorithms, no tracking trackers, and no selling of student notes. Our goal is to provide honest, private, high-performance learning tools that anyone can use for free.
        </p>
      </motion.section>

      {/* 6. Call to Action */}
      <motion.section {...sectionVariants} className="text-center py-8 sm:py-12 space-y-5">
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
          Ready to study with verified answers?
        </h2>
        <p className="font-serif text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
          Upload your notes, connect your AI in two clicks, and start learning with real citations.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {isLoggedIn ? (
            <Link href="/app">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Open Workspace <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/sign-up">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  Get Started Free <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>
              <Link href="/features">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Explore Features Tour
                </Button>
              </Link>
            </>
          )}
        </div>
      </motion.section>
    </div>
  );
}

