'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button, Badge, Card } from '@/components/ui';
import {
  UploadCloud,
  MessageSquareQuote,
  Sparkles,
  ArrowRight,
  Database,
  Search,
  CheckCircle,
  FileText,
  AlertCircle,
  Sliders,
  ShieldCheck,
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

export function HowItWorksClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 3 STEPS STORYTELLING */}
      <motion.section {...sectionVariants} className="space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <Badge variant="neutral">The 3-Step Journey</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Simple to Use, Honest by Design
          </h2>
          <p className="font-serif text-sm text-muted-foreground">
            How Learning Partner turns your raw notes into verified knowledge in 3 easy steps.
          </p>
        </div>

        <div className="space-y-5">
          {/* Step 1 */}
          <motion.div {...cardItemVariants}>
            <Card className="p-6 sm:p-8 bg-surface/80 border-border flex flex-col md:flex-row gap-6 items-start hover:border-brand-500/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-400 flex items-center justify-center font-display font-extrabold text-lg shrink-0">
                1
              </div>
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <UploadCloud className="w-5 h-5 text-brand-400" />
                  <h3 className="font-display font-bold text-lg sm:text-xl text-foreground">
                    Upload Your Study Materials
                  </h3>
                </div>
                <p className="font-serif text-sm text-muted-foreground leading-relaxed">
                  Drop in your lecture slides, class notes, textbook PDFs, Word documents, or web links. Learning Partner cleans the text, removes confusing layout clutter, and organizes everything into easy-to-search passages.
                </p>
                <div className="pt-2 flex flex-wrap gap-2 text-xs font-mono text-muted-foreground">
                  <span className="px-2.5 py-1 rounded-lg bg-surface-raised border border-border">PDFs (.pdf)</span>
                  <span className="px-2.5 py-1 rounded-lg bg-surface-raised border border-border">Word (.docx)</span>
                  <span className="px-2.5 py-1 rounded-lg bg-surface-raised border border-border">Markdown (.md)</span>
                  <span className="px-2.5 py-1 rounded-lg bg-surface-raised border border-border">Web Articles</span>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Step 2 */}
          <motion.div {...cardItemVariants}>
            <Card className="p-6 sm:p-8 bg-surface/80 border-border flex flex-col md:flex-row gap-6 items-start hover:border-brand-500/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-display font-extrabold text-lg shrink-0">
                2
              </div>
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <MessageSquareQuote className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-display font-bold text-lg sm:text-xl text-foreground">
                    Ask, Learn, or Practice
                  </h3>
                </div>
                <p className="font-serif text-sm text-muted-foreground leading-relaxed">
                  Choose how you want to learn: <strong>Chat</strong> for straight answers with clickable page citations, <strong>Learn</strong> for patient step-by-step guidance (you can even snap a photo of a textbook problem!), or <strong>Quiz</strong> for interactive practice questions with instant scoring.
                </p>
                <div className="pt-2 flex flex-wrap gap-2 text-xs font-mono text-muted-foreground">
                  <span className="px-2.5 py-1 rounded-lg bg-surface-raised border border-border">Clickable Citations [1]</span>
                  <span className="px-2.5 py-1 rounded-lg bg-surface-raised border border-border">Photo Uploads</span>
                  <span className="px-2.5 py-1 rounded-lg bg-surface-raised border border-border">Zero Guesswork</span>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Step 3 */}
          <motion.div {...cardItemVariants}>
            <Card className="p-6 sm:p-8 bg-surface/80 border-border flex flex-col md:flex-row gap-6 items-start hover:border-brand-500/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-display font-extrabold text-lg shrink-0">
                3
              </div>
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-display font-bold text-lg sm:text-xl text-foreground">
                    Generate Podcasts &amp; Study Tools
                  </h3>
                </div>
                <p className="font-serif text-sm text-muted-foreground leading-relaxed">
                  Turn your documents into structured study guides, digital flashcards, visual mind maps, or listen to a 2-host audio podcast between Alex and Jordan while walking or commuting.
                </p>
                <div className="pt-2 flex flex-wrap gap-2 text-xs font-mono text-muted-foreground">
                  <span className="px-2.5 py-1 rounded-lg bg-surface-raised border border-border">Alex &amp; Jordan Podcasts</span>
                  <span className="px-2.5 py-1 rounded-lg bg-surface-raised border border-border">Flippable Flashcards</span>
                  <span className="px-2.5 py-1 rounded-lg bg-surface-raised border border-border">Study Guides</span>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </motion.section>

      {/* UNDER THE HOOD EXPLANATION */}
      <motion.section {...sectionVariants} className="space-y-8">
        <div className="space-y-2">
          <Badge variant="neutral">Under The Hood</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            How It Works in Plain English
          </h2>
          <p className="font-serif text-sm sm:text-base text-muted-foreground leading-relaxed">
            How does Learning Partner prevent hallucinations? Here is the exact process explained simply:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <motion.div {...cardItemVariants} className="p-6 rounded-2xl bg-surface/80 border border-border space-y-3">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-base text-foreground">
              1. Organizing the Passages
            </h4>
            <p className="font-serif text-sm text-muted-foreground leading-relaxed">
              When you upload a long textbook or 80-page slide deck, we divide it into bite-sized paragraphs. A little bit of text overlaps between sections so ideas in the middle of a sentence never get lost.
            </p>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-6 rounded-2xl bg-surface/80 border border-border space-y-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <Search className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-base text-foreground">
              2. Smart Search for Exact Answers
            </h4>
            <p className="font-serif text-sm text-muted-foreground leading-relaxed">
              When you ask a question, the search engine looks for both exact matching words (like specific names or formulas) and the overall meaning of your question to pick the most relevant passages.
            </p>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-6 rounded-2xl bg-surface/80 border border-border space-y-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-base text-foreground">
              3. Strict Rule: Truth Only
            </h4>
            <p className="font-serif text-sm text-muted-foreground leading-relaxed">
              The AI gets very strict instructions: &ldquo;Only answer using these exact passages from the user&apos;s files. If the answer is not mentioned, say so clearly.&rdquo; This stops it from guessing or inventing fake facts.
            </p>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-6 rounded-2xl bg-surface/80 border border-border space-y-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <h4 className="font-display font-bold text-base text-foreground">
              4. Clickable Number Badges
            </h4>
            <p className="font-serif text-sm text-muted-foreground leading-relaxed">
              As the answer streams onto your screen, little tags like <span className="text-brand-400 font-mono font-bold">[1]</span> or <span className="text-brand-400 font-mono font-bold">[2]</span> appear. Clicking one instantly displays the exact document, page number, and sentence used.
            </p>
          </motion.div>
        </div>

        {/* Honest Accuracy Disclaimer */}
        <motion.div {...cardItemVariants} className="p-6 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-xs sm:text-sm font-sans space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-display font-bold">
            <AlertCircle className="w-5 h-5 shrink-0" />
            An Honest Note on AI Accuracy
          </div>
          <p className="text-muted-foreground leading-relaxed">
            While grounded citations prevent chatbots from inventing random answers, AI models can occasionally misinterpret tricky math formulas or miss subtle nuances. Learning Partner is designed to speed up your study and review, but you should always double-check important claims before major exams or professional certifications!
          </p>
        </motion.div>
      </motion.section>

      {/* CTA */}
      <motion.section {...sectionVariants} className="text-center py-8 sm:py-12 space-y-5">
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
          Ready to try it on your own notes?
        </h2>
        <p className="font-serif text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
          Create your first notebook in seconds. Upload your study files and see verified citations in action.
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
