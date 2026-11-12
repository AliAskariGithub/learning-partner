import React from 'react';
import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/PageShell';
import { siteConfig } from '@/config/site';
import { getSession } from '@/lib/auth/session';
import { ConnectAiClient } from './ConnectAiClient';

export const metadata: Metadata = {
  title: `Connect Your AI Guide — ${siteConfig.name}`,
  description:
    'Step-by-step setup guide for connecting Google Gemini Free Tier, ChatGPT Plus/Pro, Anthropic Claude, OpenAI, Groq, and custom endpoints.',
  alternates: {
    canonical: `${siteConfig.url}/connect-ai`,
  },
};

export default async function ConnectAiPage() {
  const session = await getSession();
  const isLoggedIn = !!session?.user;
  const chatGptEnabled = siteConfig.features.chatGptEnabled;

  return (
    <PageShell
      title="Connect Your AI Provider (BYOK)"
      intro="Learning Partner operates on Bring Your Own AI. Choose your model, retain your privacy agreements, and pay provider wholesale rates directly—or study for free on Google Gemini."
      badge="Setup Guide"
      isLoggedIn={isLoggedIn}
      maxWidth="xl"
    >
      <ConnectAiClient isLoggedIn={isLoggedIn} chatGptEnabled={chatGptEnabled} />
    </PageShell>
  );
}
