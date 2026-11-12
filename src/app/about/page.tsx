import React from 'react';
import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/PageShell';
import { siteConfig } from '@/config/site';
import { getSession } from '@/lib/auth/session';
import { AboutClient } from './AboutClient';

export const metadata: Metadata = {
  title: `About — ${siteConfig.name}`,
  description:
    'Learn about our mission to provide a free, open-source, bring-your-own-AI study workspace strictly grounded in your own documents.',
  alternates: {
    canonical: `${siteConfig.url}/about`,
  },
};

export default async function AboutPage() {
  const session = await getSession();
  const isLoggedIn = !!session?.user;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: siteConfig.url,
    founder: {
      '@type': 'Person',
      name: siteConfig.owner.displayName,
    },
    description: siteConfig.description,
  };

  return (
    <PageShell
      title="Study with Truth, Not Hallucinations"
      intro="Learning Partner is an open-source, bring-your-own-AI study workspace designed to turn scattered lecture slides, textbook chapters, and research papers into verifiable knowledge."
      badge="About Learning Partner"
      isLoggedIn={isLoggedIn}
      maxWidth="xl"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AboutClient isLoggedIn={isLoggedIn} />
    </PageShell>
  );
}
