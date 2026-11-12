'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { FeedbackPopover } from '@/components/feedback/FeedbackPopover';
import { Quote, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Testimonial {
  name: string;
  role: string;
  avatar: string;
  content: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Dr. Elena Rostova',
    role: 'Postdoctoral Fellow in Neuroscience, Stanford',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    content:
      'Grounding every answer in our actual paper PDFs with verifiable bracketed citations has saved our lab dozens of hours every week. Zero hallucinated references.',
  },
  {
    name: 'Marcus Chen',
    role: '3rd-Year Medical Student, Johns Hopkins',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    content:
      'The 2-host audio overviews (Alex & Jordan) turn my 60-page immunology decks into conversational podcast deep dives for my commute. It feels like having personal professors on speed dial.',
  },
  {
    name: 'Prof. Sarah Jenkins',
    role: 'Professor of Distributed Systems, MIT',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    content:
      'I recommend Learning Partner to all my research students. The strict absence-of-information guardrails ensure it never invents concepts outside the assigned reading material.',
  },
  {
    name: 'Amara Okafor',
    role: 'PhD Candidate in Bioinformatics, Oxford',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&auto=format&fit=crop&q=80',
    content:
      'Multi-modal ingestion effortlessly digests dense 100-page genomics PDFs without choking on complex chemical tables and mathematical equations. Indispensable for literature review.',
  },
  {
    name: 'Julian Vance',
    role: 'Senior Software Architect & OSS Contributor',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    content:
      'NotebookLM was good, but locked in. Learning Partner gives me full model choice — Claude 3.5 Sonnet, GPT-4o, or Gemini 3.5 Flash — with total database privacy in Neon Postgres.',
  },
  {
    name: 'Priya Sharma',
    role: 'Lead Data Scientist & Technical Author',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    content:
      'The concept mind maps and active recall questions generated from my research notes helped me structure an entire 12-chapter machine learning textbook in record time.',
  },
  {
    name: 'Liam O’Connor',
    role: 'Graduate Economics Researcher, LSE',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    content:
      'The interactive quizzes and study guides pinpoint exactly where my understanding has gaps before oral exams. The citation chips linking to original pages are pure magic.',
  },
];

export function TestimonialsSection() {
  const [isPaused, setIsPaused] = React.useState(false);

  // Duplicate testimonials list to create infinite seamless vertical marquee loop
  const duplicatedTestimonials = React.useMemo(
    () => [...TESTIMONIALS, ...TESTIMONIALS],
    []
  );

  return (
    <section
      id="testimonials-section"
      className="py-16 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto w-full border-t border-border relative z-10 font-sans"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Left Column: Heading, Subtitle & Interactive Feedback Popover */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-start space-y-4 text-left"
        >
          <Badge variant="brand" className="gap-1.5 px-3 py-1 text-xs font-sans">
            <Sparkles className="w-3.5 h-3.5 text-brand-400" />
            Loved by Learners &amp; Researchers
          </Badge>

          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.12]">
            Trusted by minds who{' '}
            <span className="text-brand-400">
              demand accuracy
            </span>
            .
          </h2>

          <p className="text-muted-foreground font-sans text-sm sm:text-base max-w-md leading-relaxed">
            From doctoral researchers verifying dense citations to students prepping for medical boards—see how learners master difficult material with zero hallucinations.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
            {/* Popover of the Feedback form saving to Database */}
            <FeedbackPopover
              buttonText="Send Feedback or Report Bug"
              buttonVariant="secondary"
              className="w-full sm:w-auto"
            />
          </div>
        </motion.div>

        {/* Right Column: Seamless Vertical Moving Testimonials (No outer wrapper card / border) */}
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative h-[460px] sm:h-[520px] w-full overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Top Fade Gradient Mask fading seamlessly into background */}
          <div className="pointer-events-none absolute top-0 right-0 left-0 z-20 h-24 bg-gradient-to-b from-background via-background/80 to-transparent" />

          {/* Smooth Continuous Bottom-to-Top Moving Marquee Column */}
          <div className="relative h-full w-full overflow-hidden px-1 sm:px-2">
            <motion.div
              className="flex flex-col gap-4 py-4"
              animate={
                isPaused
                  ? false
                  : {
                      y: ['0%', '-50%'],
                    }
              }
              transition={{
                duration: 30,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{
                willChange: 'transform',
              }}
            >
              {duplicatedTestimonials.map((item, index) => (
                <div
                  key={`${item.name}-${index}`}
                  className="shrink-0 transition-transform duration-200 hover:scale-[1.01]"
                >
                  <Card className="rounded-3xl border border-zinc-800/80 bg-zinc-900/90 hover:bg-zinc-800/90 p-5 sm:p-6 shadow-xl transition-colors duration-200">
                    <CardContent className="p-0 flex flex-col gap-3.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar className="h-10 w-10 rounded-full border border-border/80">
                            <AvatarImage src={item.avatar} alt={item.name} />
                            <AvatarFallback className="font-sans text-xs font-semibold">
                              {item.name
                                .split(' ')
                                .map((n) => n[0])
                                .join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col min-w-0">
                            <span className="text-foreground text-sm sm:text-base font-sans font-semibold tracking-tight truncate">
                              {item.name}
                            </span>
                            <span className="text-muted-foreground text-xs font-sans truncate">
                              {item.role}
                            </span>
                          </div>
                        </div>
                        <Quote className="h-5 w-5 fill-sky-400 text-sky-400 shrink-0 ml-2 opacity-90" />
                      </div>
                      <p className="text-foreground/90 text-xs sm:text-sm font-sans font-normal leading-relaxed">
                        &ldquo;{item.content}&rdquo;
                      </p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Bottom Fade Gradient Mask fading seamlessly into background */}
          <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-24 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </motion.div>
      </div>
    </section>
  );
}
