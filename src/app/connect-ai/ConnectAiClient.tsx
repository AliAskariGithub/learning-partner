'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button, Card, Badge } from '@/components/ui';
import { siteConfig } from '@/config/site';
import {
  Key,
  ExternalLink,
  ShieldCheck,
  Zap,
  HelpCircle,
  AlertTriangle,
  Server,
  ArrowRight,
  Lock,
  CheckCircle,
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

export function ConnectAiClient({
  isLoggedIn,
  chatGptEnabled,
}: {
  isLoggedIn: boolean;
  chatGptEnabled: boolean;
}) {
  return (
    <div className="space-y-16 sm:space-y-24">
      {/* Important Consumer Subscription Notice */}
      <motion.div {...sectionVariants}>
        <div className="p-5 sm:p-6 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm font-sans space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-display font-bold">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            Important Note on Web Subscriptions
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Consumer web memberships (like <strong>ChatGPT Plus</strong>, <strong>Claude Pro</strong>, or <strong>Gemini Advanced</strong>) do not provide API keys for third-party study apps. To connect an AI, you simply generate a free API key from their developer page (like Google AI Studio or OpenAI Platform). It only takes about two minutes!
          </p>
        </div>
      </motion.div>

      {/* 1. GOOGLE GEMINI KEY (RECOMMENDED) */}
      <motion.section {...sectionVariants} className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center font-display font-bold text-sm">
              1
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
              Google Gemini (Recommended — 100% Free)
            </h2>
          </div>
          <Badge variant="neutral">Best for Students • Free Tier Available</Badge>
        </div>

        <p className="font-serif text-sm text-muted-foreground leading-relaxed">
          Google offers a generous developer free tier for Gemini models (including Gemini 3.8 Flash). It provides super-fast answers, supports photo uploads, and can remember entire textbook chapters at once.
        </p>

        <Card className="p-6 bg-surface/80 border-border space-y-4">
          <h4 className="font-display font-semibold text-sm text-foreground">
            How to get your free Gemini Key:
          </h4>
          <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm font-sans text-muted-foreground">
            <li>
              Open the official <strong>Google AI Studio</strong> key page:{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:underline inline-flex items-center gap-0.5 font-medium"
              >
                aistudio.google.com/apikey <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>
            </li>
            <li>Sign in with your standard Google account.</li>
            <li>Click <strong>Create API Key</strong> and copy the generated key string.</li>
            <li>In Learning Partner, click the model button in your chat bar and pick <strong>Google Gemini</strong>.</li>
            <li>Paste your key and click <strong>Save &amp; Connect</strong>. You&apos;re ready to study!</li>
          </ol>

          <div className="p-4 rounded-xl bg-surface-raised border border-border space-y-2 text-xs font-sans">
            <div className="font-display font-semibold text-foreground flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Free Limits &amp; Privacy Details:
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Google gives you plenty of free questions every day. If you ever hit a temporary limit, you can simply wait a short while or switch to another model. Your key is stored with bank-grade encryption directly in your private account.
            </p>
          </div>
        </Card>
      </motion.section>

      {/* 2. CHATGPT & OPENAI */}
      <motion.section {...sectionVariants} className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-display font-bold text-sm">
              2
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
              OpenAI (GPT-4o &amp; ChatGPT)
            </h2>
          </div>
          {chatGptEnabled ? (
            <Badge variant="neutral">Direct Account Login</Badge>
          ) : (
            <Badge variant="neutral" className="bg-brand-500/10 text-brand-400 border-brand-500/20">
              API Key Supported
            </Badge>
          )}
        </div>

        <p className="font-serif text-sm text-muted-foreground leading-relaxed">
          Connect your OpenAI developer key to use GPT-4o and natural podcast voice synthesis:
        </p>

        <Card className="p-6 bg-surface/80 border-border space-y-4">
          <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm font-sans text-muted-foreground">
            <li>
              Go to{' '}
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:underline inline-flex items-center gap-0.5 font-medium"
              >
                platform.openai.com/api-keys <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>
            </li>
            <li>Click <strong>Create new secret key</strong> and copy it.</li>
            <li>Select <strong>OpenAI</strong> in the Learning Partner model menu, paste your key, and save.</li>
          </ol>
          <div className="p-3.5 rounded-xl bg-surface-raised border border-border text-xs font-sans text-muted-foreground">
            <strong className="text-foreground">Privacy guarantee:</strong> OpenAI commercial developer terms explicitly state that customer API data is never used to train their models.
          </div>
        </Card>
      </motion.section>

      {/* 3. OTHER PLATFORMS */}
      <motion.section {...sectionVariants} className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-display font-bold text-sm">
            3
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
            Anthropic Claude, Groq &amp; Local AI
          </h2>
        </div>

        <p className="font-serif text-sm sm:text-base text-muted-foreground leading-relaxed">
          Learning Partner is model-agnostic. Choose whichever model fits your subject best:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border space-y-2">
            <h4 className="font-display font-semibold text-sm text-foreground">Anthropic Claude Key</h4>
            <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Create a key at{' '}
              <a
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:underline inline-flex items-center gap-0.5 font-medium"
              >
                console.anthropic.com <ExternalLink className="w-3 h-3" />
              </a>. Loved by researchers for deep writing, thoughtful analysis, and 200k word context.
            </p>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border space-y-2">
            <h4 className="font-display font-semibold text-sm text-foreground">Groq Cloud</h4>
            <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Create a free key at{' '}
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:underline inline-flex items-center gap-0.5 font-medium"
              >
                console.groq.com <ExternalLink className="w-3 h-3" />
              </a>. Ultra-fast answers powered by open-source models like Llama 3 with instant response speed.
            </p>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border space-y-2">
            <h4 className="font-display font-semibold text-sm text-foreground">Local Ollama / vLLM</h4>
            <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Run models locally on your computer with zero internet required. Select <strong>Browser Mode</strong> to connect straight to your local port (e.g. <code>localhost:11434</code>) without any data leaving your device.
            </p>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border space-y-2">
            <h4 className="font-display font-semibold text-sm text-foreground">OpenRouter</h4>
            <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Create a key at{' '}
              <a
                href="https://openrouter.ai/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:underline inline-flex items-center gap-0.5 font-medium"
              >
                openrouter.ai <ExternalLink className="w-3 h-3" />
              </a>. Access hundreds of specialized open-source and proprietary models using a single account balance.
            </p>
          </motion.div>
        </div>

        <motion.div {...cardItemVariants} className="p-5 sm:p-6 rounded-2xl bg-brand-500/5 border border-brand-500/25 space-y-2">
          <h3 className="font-display font-bold text-sm sm:text-base text-foreground">
            Configure Models &amp; &ldquo;Fetch all models&rdquo;
          </h3>
          <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Once connected, open <strong>Configure models</strong> from the model dropdown or Settings to fetch every model your key can access. Filter by Free vs. Paid tier, capability (Vision, Audio, Structured Output, Reasoning), or purpose (Chat, Embeddings, Voice TTS), run budgeted test probes, pin favorites, and choose exactly which models appear in your dropdown.
          </p>
        </motion.div>
      </motion.section>

      {/* 4. TROUBLESHOOTING COMMON CONNECTION ISSUES */}
      <motion.section {...sectionVariants} className="space-y-6">
        <div className="space-y-2">
          <Badge variant="neutral">Help &amp; Answers</Badge>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground">
            Frequently Asked Setup Questions
          </h2>
        </div>

        <div className="space-y-3">
          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border space-y-1">
            <h4 className="font-display font-semibold text-sm text-foreground">
              What if I see &ldquo;Invalid API Key (401)&rdquo;?
            </h4>
            <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Make sure you copied the whole key without any extra spaces before or after. If you recently reset your key in your developer console, paste the new one into Learning Partner.
            </p>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border space-y-1">
            <h4 className="font-display font-semibold text-sm text-foreground">
              What if I see &ldquo;Rate Limit Reached (429)&rdquo;?
            </h4>
            <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Free developer keys have temporary minute and daily request limits set by Google or OpenAI. You can wait a moment for the timer to reset, switch to another model, or add a small payment method to your provider account.
            </p>
          </motion.div>

          <motion.div {...cardItemVariants} className="p-5 rounded-2xl bg-surface/80 border border-border space-y-1">
            <h4 className="font-display font-semibold text-sm text-foreground">
              How do I know my keys and documents are safe?
            </h4>
            <p className="font-sans text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Your API keys are encrypted with bank-level encryption before being stored in your private database account. They are never shown in browser developer tools, never shared with third parties, and never logged.
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* Call to Action */}
      <motion.section {...sectionVariants} className="text-center py-8 sm:py-12 space-y-5">
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight">
          Ready to set up your study partner?
        </h2>
        <p className="font-serif text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
          It takes less than two minutes. Connect your free Gemini key and begin studying your documents with verified citations.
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

