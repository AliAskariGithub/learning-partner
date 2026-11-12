'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button, Card, Badge } from '@/components/ui';
import {
  Check,
  Zap,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  ExternalLink,
  Sparkles,
  HelpCircle,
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

export function PricingClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 1. Core Software Cost Card */}
      <motion.div {...sectionVariants}>
        <Card className="p-6 sm:p-8 bg-surface/80 border-brand-500/30 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <Badge variant="neutral" className="mb-2">Free &amp; Open Source</Badge>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                Learning Partner Workspace
              </h2>
              <p className="font-serif text-sm text-muted-foreground mt-2 max-w-xl leading-relaxed">
                Full access to upload documents, search your notes, use all three study modes, and generate podcasts, quizzes, flashcards, and study guides.
              </p>
            </div>
            <div className="text-left md:text-right shrink-0">
              <div className="font-display text-4xl sm:text-5xl font-extrabold text-foreground">
                $0
              </div>
              <div className="text-xs font-mono text-brand-400 mt-1 font-semibold">
                Zero software subscription fees
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm font-sans text-muted-foreground">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Unlimited study notebooks</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Up to 50 sources per notebook (25MB each)</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>7 Studio Synthesizers + Voice Podcasts</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Complete self-service export &amp; zero tracking</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* 2. What You Pay to AI Providers */}
      <motion.section {...sectionVariants} className="space-y-6">
        <div className="space-y-2">
          <Badge variant="neutral">Direct Wholesale Cost</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            How Bring Your Own AI Saves You Money
          </h2>
          <p className="font-serif text-sm sm:text-base text-muted-foreground leading-relaxed">
            Most study apps charge you $20/month just to pass your questions to an AI. With Learning Partner, you connect your own AI key. Google Gemini gives you a huge free tier, and other providers charge true wholesale pennies with zero markups:
          </p>
        </div>

        {/* Connection Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-sm text-foreground">Google Gemini Free</span>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">100% Free</span>
                </div>
                <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Best choice for students. Huge memory for textbooks, fast responses, and $0 cost on Google AI Studio.
                </p>
              </div>
              <div className="mt-4 pt-3 text-xs font-sans text-muted-foreground">
                <strong className="text-foreground">Setup:</strong> 2 minutes with your Google account.
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-sm text-foreground">OpenAI (GPT-4o)</span>
                  <span className="text-xs font-bold text-muted-foreground bg-surface-raised px-2 py-0.5 rounded-full">~$0.01 / session</span>
                </div>
                <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  World-class reasoning and natural voices. Billed per question directly by OpenAI at wholesale rates.
                </p>
              </div>
              <div className="mt-4 pt-3 text-xs font-sans text-muted-foreground">
                <strong className="text-foreground">Privacy:</strong> OpenAI does not train on API queries.
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-sm text-foreground">Anthropic Claude</span>
                  <span className="text-xs font-bold text-muted-foreground bg-surface-raised px-2 py-0.5 rounded-full">~$0.02 / session</span>
                </div>
                <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Renowned for deep academic writing, careful nuance, and massive 200,000 word memory.
                </p>
              </div>
              <div className="mt-4 pt-3 text-xs font-sans text-muted-foreground">
                <strong className="text-foreground">Privacy:</strong> Never trained on API inputs.
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-sm text-foreground">Groq Cloud</span>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">Free Tier</span>
                </div>
                <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Instant, lightning-fast text generation powered by open-source models like Llama 3.
                </p>
              </div>
              <div className="mt-4 pt-3 text-xs font-sans text-muted-foreground">
                <strong className="text-foreground">Speed:</strong> Instantaneous answer streaming.
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-sm text-foreground">Local Ollama / vLLM</span>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">100% Free</span>
                </div>
                <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Run AI directly on your own laptop or desktop GPU. 100% private, offline, and zero network traffic.
                </p>
              </div>
              <div className="mt-4 pt-3 text-xs font-sans text-muted-foreground">
                <strong className="text-foreground">Setup:</strong> For users with local AI software.
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-sm text-foreground">OpenRouter</span>
                  <span className="text-xs font-bold text-muted-foreground bg-surface-raised px-2 py-0.5 rounded-full">Pay As You Go</span>
                </div>
                <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Access hundreds of different open-source and specialized AI models through one single account.
                </p>
              </div>
              <div className="mt-4 pt-3 text-xs font-sans text-muted-foreground">
                <strong className="text-foreground">Flexibility:</strong> Test dozens of model variants.
              </div>
            </Card>
          </motion.div>
        </div>
      </motion.section>

      {/* 3. Note on Rate Limits */}
      <motion.section {...sectionVariants}>
        <div className="p-6 rounded-2xl bg-surface/80 border border-border text-xs sm:text-sm font-sans space-y-2">
          <div className="flex items-center gap-2 text-foreground font-display font-bold">
            <AlertCircle className="w-5 h-5 text-brand-400 shrink-0" />
            Where Do Daily Limits Come From?
          </div>
          <p className="text-muted-foreground leading-relaxed">
            All usage caps (like Google Gemini&apos;s daily free-tier limit) come directly from the AI providers, not from Learning Partner. If you see a &ldquo;Rate Limit Reached&rdquo; message, you can wait for the timer to reset, switch to another model, or set a small $5 monthly cap in your provider settings.
          </p>
        </div>
      </motion.section>

      {/* 4. Call to Action */}
      <motion.section {...sectionVariants} className="text-center py-8 sm:py-12 space-y-5">
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
          Start studying with zero software fees
        </h2>
        <p className="font-serif text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
          No credit card required. Connect Google Gemini for free and start studying your notes today.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          {isLoggedIn ? (
            <Link href="/app">
              <Button variant="primary" size="lg">
                Open Workspace <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          ) : (
            <Link href="/sign-up">
              <Button variant="primary" size="lg">
                Get Started Free <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          )}
        </div>
      </motion.section>
    </div>
  );
}

