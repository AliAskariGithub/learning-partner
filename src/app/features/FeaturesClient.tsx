'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button, Badge, Card } from '@/components/ui';
import {
  FileText,
  Sparkles,
  Layers,
  ArrowRight,
  CheckCircle,
  HelpCircle,
  Volume2,
  BookOpen,
  GitFork,
  ScrollText,
  Paperclip,
  Check,
  X,
  Eye,
  Brain,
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

export function FeaturesClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  // Interactive miniature state
  const [activeTab, setActiveTab] = useState<'chat' | 'learn' | 'quiz'>('chat');
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [sourceEnabled, setSourceEnabled] = useState(true);

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 1. SOURCES FEATURE */}
      <motion.section id="sources" {...sectionVariants} className="space-y-6">
        <div className="space-y-2">
          <Badge variant="neutral">Document Upload</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Upload Any Study Material in Seconds
          </h2>
          <p className="font-serif text-sm sm:text-base text-muted-foreground leading-relaxed">
            Drag and drop your lecture slides, class notes, textbook chapters, or web links. Learning Partner prepares your files so you can search and ask questions right away. Supports PDFs, Microsoft Word (.docx), Markdown (.md), text files (.txt), and online articles up to 25MB each.
          </p>
        </div>

        {/* Miniature Source UI */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={sourceEnabled}
                    onChange={(e) => setSourceEnabled(e.target.checked)}
                    className="mt-1 rounded border-border text-brand-600 focus:ring-brand-500 cursor-pointer"
                    aria-label="Toggle source"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-display font-semibold text-xs sm:text-sm text-foreground">
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 text-[10px] font-bold">PDF</span>
                      <span className="truncate max-w-[200px] sm:max-w-[260px]">biology-chapter-4.pdf</span>
                    </div>
                    <div className="text-xs text-muted-foreground font-sans mt-1">
                      14,800 words • {sourceEnabled ? (
                        <span className="text-emerald-400 font-semibold">Active &amp; Ready for Questions</span>
                      ) : (
                        <span className="text-muted-foreground italic">Temporarily Paused</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 text-xs font-sans text-muted-foreground flex items-center justify-between">
                <span>Indexed into 22 easy-to-read sections</span>
                <span className="text-brand-400 font-semibold text-xs">Search Ready</span>
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={true}
                    readOnly
                    className="mt-1 rounded border-border text-brand-600 focus:ring-brand-500"
                    aria-label="Source ready"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-display font-semibold text-xs sm:text-sm text-foreground">
                      <span className="px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-400 text-[10px] font-bold">URL</span>
                      <span className="truncate max-w-[200px] sm:max-w-[260px]">https://wikipedia.org/wiki/Photosynthesis</span>
                    </div>
                    <div className="text-xs text-muted-foreground font-sans mt-1">
                      8,450 words • <span className="text-emerald-400 font-semibold">Active &amp; Ready for Questions</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 text-xs font-sans text-muted-foreground flex items-center justify-between">
                <span>Cleaned article text without web clutter</span>
                <span className="text-brand-400 font-semibold text-xs">Safe Public Page</span>
              </div>
            </Card>
          </motion.div>
        </div>
      </motion.section>

      {/* 2. CITED ANSWERS FEATURE */}
      <motion.section id="citations" {...sectionVariants} className="space-y-6">
        <div className="space-y-2">
          <Badge variant="neutral">Honest Answers</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Clickable Citations on Every Answer
          </h2>
          <p className="font-serif text-sm sm:text-base text-muted-foreground leading-relaxed">
            Never guess where an answer came from. Learning Partner places small clickable numbers right inside the response. Click any number to highlight the exact page and sentence in your original document.
          </p>
        </div>

        {/* Miniature Citation UI */}
        <Card className="p-5 sm:p-6 bg-surface/80 border-border space-y-4">
          <div className="text-xs font-mono text-brand-400 uppercase tracking-wider font-semibold">
            Sample Grounded Response
          </div>
          <div className="font-sans text-sm sm:text-base text-foreground leading-relaxed space-y-3">
            <p>
              According to Miller’s law, working memory capacity in human adults is traditionally characterized by seven plus or minus two chunks of information{' '}
              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-brand-500/15 text-brand-400 font-mono text-xs font-bold border border-brand-500/30 cursor-pointer hover:bg-brand-500/25">
                [1]
              </span>
              . However, modern research studies cited in chapter 4 show that visual memory often saturates closer to four distinct items{' '}
              <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-brand-500/15 text-brand-400 font-mono text-xs font-bold border border-brand-500/30 cursor-pointer hover:bg-brand-500/25">
                [2]
              </span>
              .
            </p>
          </div>

          {/* Citation Inspector Drawer */}
          <div className="p-4 rounded-xl bg-surface-raised border border-border text-xs font-sans space-y-2">
            <div className="flex items-center justify-between text-muted-foreground text-xs font-mono">
              <span className="font-semibold text-foreground">Citation [1] Found</span>
              <span>biology-chapter-4.pdf • Page 84</span>
            </div>
            <p className="text-muted-foreground italic pl-3 border-l-2 border-brand-500 text-xs leading-relaxed">
              &ldquo;...demonstrated that the span of absolute judgment and immediate memory is bounded by approximately seven discrete items across auditory and visual stimuli.&rdquo;
            </p>
          </div>
        </Card>
      </motion.section>

      {/* 3. THE THREE MODES */}
      <motion.section id="modes" {...sectionVariants} className="space-y-6">
        <div className="space-y-2">
          <Badge variant="neutral">Study Flexibility</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Three Tailored Study Modes
          </h2>
          <p className="font-serif text-sm sm:text-base text-muted-foreground leading-relaxed">
            Choose how you want to interact depending on what you need today:
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 pb-2">
          {(['chat', 'learn', 'quiz'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setActiveTab(mode)}
              className={`px-4 py-2 rounded-xl font-display font-semibold text-xs sm:text-sm capitalize transition-all cursor-pointer ${
                activeTab === mode
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'bg-surface/80 text-muted-foreground hover:text-foreground'
              }`}
            >
              {mode} Mode
            </button>
          ))}
        </div>

        {/* Active Mode Interactive Demo */}
        {activeTab === 'chat' && (
          <Card className="p-5 sm:p-6 bg-surface/80 border-border space-y-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-display font-bold text-foreground">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-500" />
              Chat Mode: Quick, Direct Answers
            </div>
            <p className="font-sans text-sm text-muted-foreground leading-relaxed">
              Gives you fast, clear answers with page numbers. Perfect when you are looking for specific definitions, formulas, or summaries across hundreds of pages of lecture slides and readings.
            </p>
          </Card>
        )}

        {activeTab === 'learn' && (
          <Card className="p-5 sm:p-6 bg-surface/80 border-border space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-display font-bold text-foreground">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                Learn Mode: Step-by-Step Tutor &amp; Photo Uploads
              </div>
              <Badge variant="neutral" className="text-[10px]">Photo Uploads Ready</Badge>
            </div>
            <p className="font-sans text-sm text-muted-foreground leading-relaxed">
              Instead of just handing you the final answer, the tutor acts like a patient teacher in distraction-free <strong>F11 full-screen focus mode</strong>. It guides you step by step with helpful questions, and you can attach a photo of a textbook problem or homework diagram using the paperclip button!
            </p>
            <div className="p-3 rounded-xl bg-surface-raised border border-border flex items-center justify-between text-xs font-sans text-muted-foreground">
              <span className="flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-brand-400" />
                calculus-integral-exercise.png (Uploaded)
              </span>
              <span className="text-emerald-400 font-semibold">Ready for Guided Steps</span>
            </div>
          </Card>
        )}

        {activeTab === 'quiz' && (
          <Card className="p-5 sm:p-6 bg-surface/80 border-border space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-display font-bold text-foreground">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                Quiz Mode: Interactive Practice &amp; Instant Scores
              </div>
              <span className="text-xs font-mono text-muted-foreground">Try it below</span>
            </div>

            <div className="p-4 sm:p-5 rounded-xl bg-surface-raised border border-border space-y-3">
              <div className="font-display font-semibold text-sm text-foreground">
                Quick Test: How does Learning Partner avoid making things up?
              </div>
              <div className="space-y-2">
                {[
                  { id: 0, text: 'Answers come strictly from your files; it admits when info is missing', correct: true },
                  { id: 1, text: 'It guesses when it is unsure so you always get an answer', correct: false },
                  { id: 2, text: 'It browses random public internet forums for unverified tips', correct: false },
                ].map((option) => {
                  const isSelected = selectedQuizOption === option.id;
                  let style = 'bg-surface border-border hover:border-brand-500/60 text-foreground';
                  if (isSelected) {
                    style = option.correct
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-semibold'
                      : 'bg-rose-500/10 border-rose-500 text-rose-400 font-semibold';
                  }

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedQuizOption(option.id)}
                      className={`w-full p-3 text-left rounded-lg border text-xs sm:text-sm font-sans transition-colors flex items-center justify-between cursor-pointer ${style}`}
                    >
                      <span>{option.text}</span>
                      {isSelected && (
                        <span>
                          {option.correct ? <Check className="w-4 h-4 text-emerald-400" /> : <X className="w-4 h-4 text-rose-400" />}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {selectedQuizOption !== null && (
                <div className="text-xs font-sans text-muted-foreground pt-1">
                  {selectedQuizOption === 0 ? (
                    <span className="text-emerald-400 font-semibold">Correct! Citations link directly to your uploaded text so you can always double-check.</span>
                  ) : (
                    <span className="text-rose-400 font-semibold">Not quite. Learning Partner never guesses — if your notes lack the answer, it tells you honestly.</span>
                  )}
                </div>
              )}
            </div>
          </Card>
        )}
      </motion.section>

      {/* 4. STUDIO SYNTHESIZERS */}
      <motion.section id="studio" {...sectionVariants} className="space-y-6">
        <div className="space-y-2">
          <Badge variant="neutral">The Studio</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Transform Your Notes into Study Tools
          </h2>
          <p className="font-serif text-sm sm:text-base text-muted-foreground leading-relaxed">
            Generate audio podcasts, practice quizzes, flashcards, mind maps, and curriculum study guides with a single click:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div>
                <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-3">
                  <Volume2 className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-sm text-foreground mb-1">2-Host Audio Podcast</h3>
                <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Listen to an engaging conversation between AI hosts Alex and Jordan discussing your notes on your commute.
                </p>
              </div>
              <div className="mt-4 pt-2 text-xs font-mono text-brand-400 font-semibold">
                Voice Overview
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div>
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-sm text-foreground mb-1">Interactive Quizzes</h3>
                <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Practice tests with multiple-choice questions, instant explanations, and difficulty ratings to test your memory.
                </p>
              </div>
              <div className="mt-4 pt-2 text-xs font-mono text-brand-400 font-semibold">
                Active Recall
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div>
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-3">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-sm text-foreground mb-1">Flippable Flashcards</h3>
                <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Click-to-flip cards for definitions, theorems, historical dates, and vocabulary terms.
                </p>
              </div>
              <div className="mt-4 pt-2 text-xs font-mono text-brand-400 font-semibold">
                Spaced Repetition
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div>
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-3">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-sm text-foreground mb-1">Curriculum Study Guide</h3>
                <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  A structured review guide highlighting key terms, main takeaways, and common exam questions.
                </p>
              </div>
              <div className="mt-4 pt-2 text-xs font-mono text-brand-400 font-semibold">
                Exam Prep
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div>
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center mb-3">
                  <GitFork className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-sm text-foreground mb-1">Interactive Mind Map</h3>
                <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  A visual concept diagram you can zoom and expand to understand how different topics connect.
                </p>
              </div>
              <div className="mt-4 pt-2 text-xs font-mono text-brand-400 font-semibold">
                Visual Hierarchy
              </div>
            </Card>
          </motion.div>

          <motion.div {...cardItemVariants}>
            <Card className="h-full p-5 bg-surface/80 border-border flex flex-col justify-between hover:border-brand-500/40 transition-colors">
              <div>
                <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-3">
                  <ScrollText className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-sm text-foreground mb-1">Summary &amp; Briefings</h3>
                <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Quick summaries for fast review, or formal academic briefings with source references.
                </p>
              </div>
              <div className="mt-4 pt-2 text-xs font-mono text-brand-400 font-semibold">
                Executive Synthesis
              </div>
            </Card>
          </motion.div>
        </div>
      </motion.section>

      {/* 5. SHARED NOTEBOOK MEMORY */}
      <motion.section id="memory" {...sectionVariants} className="space-y-6">
        <div className="space-y-2">
          <Badge variant="neutral">Smart Learning</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            A Study Partner That Remembers
          </h2>
          <p className="font-serif text-sm sm:text-base text-muted-foreground leading-relaxed">
            As you study across multiple days, your notebook quietly remembers what you already understand and what topics need extra practice. You never have to re-explain yourself:
          </p>
        </div>

        <Card className="p-5 sm:p-6 bg-surface/80 border-border space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
            <span className="text-foreground font-semibold">Active Memory Observations</span>
            <span className="text-emerald-400 font-semibold">Automatically Updated</span>
          </div>
          <div className="space-y-2">
            <div className="p-3 rounded-xl bg-surface-raised border border-border text-xs sm:text-sm font-sans text-foreground flex items-center justify-between">
              <span>Understands probability formulas; needs extra practice on conditional problems.</span>
              <span className="text-xs font-mono text-amber-400 font-semibold ml-2 shrink-0">Review Soon</span>
            </div>
            <div className="p-3 rounded-xl bg-surface-raised border border-border text-xs sm:text-sm font-sans text-foreground flex items-center justify-between">
              <span>Mastered calculus derivatives in Chapter 2.</span>
              <span className="text-xs font-mono text-emerald-400 font-semibold ml-2 shrink-0">Mastered</span>
            </div>
            <div className="p-3 rounded-xl bg-surface-raised border border-border text-xs sm:text-sm font-sans text-foreground flex items-center justify-between">
              <span>Prefers step-by-step bullet points with clear real-world examples.</span>
              <span className="text-xs font-mono text-brand-400 font-semibold ml-2 shrink-0">Preference</span>
            </div>
          </div>
        </Card>
      </motion.section>

      {/* 6. CLEAR AI CAPABILITIES */}
      <motion.section id="capabilities" {...sectionVariants} className="space-y-6">
        <div className="space-y-2">
          <Badge variant="neutral">Transparent AI</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
            Clear &amp; Honest AI Requirements
          </h2>
          <p className="font-serif text-sm sm:text-base text-muted-foreground leading-relaxed">
            Different AI models have different skills. Learning Partner makes it obvious which models support which features:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border space-y-2">
            <div className="font-display font-semibold text-sm text-foreground flex items-center gap-2">
              <Eye className="w-4 h-4 text-brand-400" />
              Photo &amp; Homework Uploads
            </div>
            <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Requires a vision-capable model (like Google Gemini 3.8 Flash, GPT-4o, or Claude 3.5 Sonnet) so the AI can read math equations and diagrams from your camera.
            </p>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border space-y-2">
            <div className="font-display font-semibold text-sm text-foreground flex items-center gap-2">
              <Brain className="w-4 h-4 text-emerald-400" />
              Interactive Practice Quizzes
            </div>
            <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Requires structured response support so quiz questions, choices, and answer keys render properly without annoying syntax glitches.
            </p>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border space-y-2">
            <div className="font-display font-semibold text-sm text-foreground flex items-center gap-2">
              <Headphones className="w-4 h-4 text-indigo-400" />
              Voice Overview Podcasts
            </div>
            <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Connect a Google Gemini or OpenAI key for natural studio-quality voices, or switch to the free built-in browser voice option that requires zero keys.
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* 7. Call to action */}
      <motion.section {...sectionVariants} className="text-center py-8 sm:py-12 space-y-5">
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
          Ready to experience honest studying?
        </h2>
        <p className="font-serif text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
          Start for free in seconds. Upload your materials and start learning with real citations.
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
