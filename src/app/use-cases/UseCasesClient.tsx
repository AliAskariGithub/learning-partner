'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card, Badge, Button } from '@/components/ui';
import {
  GraduationCap,
  BookOpen,
  FileText,
  HelpCircle,
  Headphones,
  ArrowRight,
  CheckCircle,
  Paperclip,
  Layers,
  Sparkles,
  Camera,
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

interface ScenarioStep {
  step: number;
  title: string;
  detail: string;
}

interface Scenario {
  id: string;
  badge: string;
  title: string;
  description: string;
  steps: ScenarioStep[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 'exam-prep',
    badge: 'Scenario 1 • Midterm Prep',
    title: 'Cramming for a College Exam from 6 Slide Decks',
    description:
      'Sarah has a biology midterm in 48 hours. She has six separate lecture slide presentations, her professor’s reading syllabus, and class notes spread across different folders.',
    steps: [
      {
        step: 1,
        title: 'Create a Course Notebook',
        detail: 'She creates a notebook named "Biology 101 — Cellular Energy" and pastes her syllabus into the Notebook Instructions.',
      },
      {
        step: 2,
        title: 'Upload Lecture Slides & Notes',
        detail: 'She drags and drops all 6 slide decks and her notes. The system cleans the text and indexes over 40,000 words into search-ready passages.',
      },
      {
        step: 3,
        title: 'Ask Questions with Page Numbers',
        detail: 'She asks: "What are the main differences between glycolysis and the citric acid cycle?" The AI answers with a clear table and cites the exact slide numbers.',
      },
      {
        step: 4,
        title: 'Generate an Exam Study Guide',
        detail: 'With one click in the Studio panel, she creates a complete study guide covering key definitions and common test questions.',
      },
    ],
  },
  {
    id: 'textbook-photos',
    badge: 'Scenario 2 • Homework Help',
    title: 'Solving Homework Problems from a Textbook Photo',
    description:
      'Alex is working through a physical calculus textbook and gets stuck on a tricky multi-step integration problem. He wants step-by-step guidance without having the answer spoiled.',
    steps: [
      {
        step: 1,
        title: 'Switch to Learn Mode',
        detail: 'Alex clicks the mode button and selects "Learn Mode" — the patient, Socratic AI tutor.',
      },
      {
        step: 2,
        title: 'Snap & Attach a Smartphone Photo',
        detail: 'He clicks the paperclip icon in the chat bar and uploads a quick smartphone picture of the textbook equation.',
      },
      {
        step: 3,
        title: 'Step-by-Step Guided Tutoring',
        detail: 'Alex asks: "How do I start step 2?" The tutor asks him what substitution variable he should try first, helping him discover the method on his own.',
      },
    ],
  },
  {
    id: 'voice-commute',
    badge: 'Scenario 3 • On-The-Go Learning',
    title: 'Listening to an Audio Podcast on the Commute',
    description:
      'Jordan has a 25-minute bus commute and needs to review two heavy chapters of European history without staring at a bouncing phone screen.',
    steps: [
      {
        step: 1,
        title: 'Select Active Chapters',
        detail: 'Jordan checks the boxes for Chapter 5 and Chapter 6 in the Sources panel.',
      },
      {
        step: 2,
        title: 'Generate Voice Overview',
        detail: 'Clicking "Voice Overview" in the Studio creates a lively 2-host audio podcast dialogue between co-hosts Alex and Jordan.',
      },
      {
        step: 3,
        title: 'Listen Hands-Free on Mobile',
        detail: 'Jordan presses Play and listens to the hosts debate key events, viewpoints, and major milestones with clear audio playback controls.',
      },
    ],
  },
  {
    id: 'quiz-revision',
    badge: 'Scenario 4 • Certification Prep',
    title: 'Targeted Review with Quizzes & Memory',
    description:
      'David is preparing for a professional Cloud Architect certification and wants to practice active recall on tricky networking topics.',
    steps: [
      {
        step: 1,
        title: 'Take an Active Recall Quiz',
        detail: 'David switches to Quiz Mode and asks: "Generate 5 tricky practice questions on virtual network peering and routing."',
      },
      {
        step: 2,
        title: 'Instant Scoring & Explanations',
        detail: 'He clicks his answers. The system scores them right away, explaining why the correct choice works and citing official documentation.',
      },
      {
        step: 3,
        title: 'Smart Memory Keeps Track',
        detail: 'The notebook memory notes that David missed a question on route tables. On his next study session, the AI proactively reviews that exact concept.',
      },
    ],
  },
  {
    id: 'research-synthesis',
    badge: 'Scenario 5 • Research Mastery',
    title: 'Dissecting a 30-Page Research Paper into Flashcards',
    description:
      'Elena is reading a dense 30-page scientific preprint. She needs to extract the core findings and memorize key medical terms quickly.',
    steps: [
      {
        step: 1,
        title: 'Add by Public URL',
        detail: 'Elena pastes the research paper link into "+ Add Source". The system extracts the clean text without any web clutter.',
      },
      {
        step: 2,
        title: 'Generate an Executive Summary',
        detail: 'She clicks "Summary" in Studio to get a fast breakdown of the core methodology, benchmark results, and limitations.',
      },
      {
        step: 3,
        title: 'Practice with Flip Cards',
        detail: 'She generates a deck of digital flashcards and flips through definitions and acronyms until she has them down cold.',
      },
    ],
  },
];

export function UseCasesClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  return (
    <div className="space-y-16 sm:space-y-24">
      {/* Realism Notice */}
      <motion.div {...sectionVariants}>
        <div className="p-5 rounded-2xl bg-surface/80 border border-border text-xs sm:text-sm font-sans text-muted-foreground flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-brand-400 shrink-0" />
          <span>
            <strong className="text-foreground">Real study workflows:</strong> Every scenario below is built directly on features that exist in Learning Partner today. No fabricated case studies or simulated claims.
          </span>
        </div>
      </motion.div>

      {/* Scenarios List */}
      <div className="space-y-8 sm:space-y-12">
        {SCENARIOS.map((scenario) => (
          <motion.div key={scenario.id} {...sectionVariants}>
            <Card className="p-6 sm:p-8 bg-surface/80 border-border space-y-6 hover:border-brand-500/40 transition-colors">
              <div className="space-y-2">
                <Badge variant="neutral">{scenario.badge}</Badge>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-foreground">
                  {scenario.title}
                </h3>
                <p className="font-serif text-sm text-muted-foreground leading-relaxed">
                  {scenario.description}
                </p>
              </div>

              {/* Exact App Steps */}
              <div className="space-y-4 pt-2">
                <h4 className="font-display font-semibold text-xs text-brand-400 uppercase tracking-wider">
                  How it works step-by-step:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {scenario.steps.map((st) => (
                    <motion.div
                      key={st.step}
                      {...cardItemVariants}
                      className="p-5 rounded-xl bg-surface-raised border border-border space-y-2"
                    >
                      <div className="flex items-center gap-2 font-display font-bold text-sm text-foreground">
                        <span className="w-6 h-6 rounded-full bg-brand-500/10 text-brand-400 flex items-center justify-center text-xs font-extrabold shrink-0">
                          {st.step}
                        </span>
                        {st.title}
                      </div>
                      <p className="font-serif text-xs sm:text-sm text-muted-foreground leading-relaxed pl-8">
                        {st.detail}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Call to Action */}
      <motion.section {...sectionVariants} className="text-center py-8 sm:py-12 space-y-5">
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
          Ready to build your own study routine?
        </h2>
        <p className="font-serif text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
          Start for free. Upload your documents and experience an AI partner that never makes things up.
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

