import React from 'react';
import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/PageShell';
import { siteConfig } from '@/config/site';
import { getSession } from '@/lib/auth/session';
import { UseCasesClient } from './UseCasesClient';

export const metadata: Metadata = {
  title: `Example Use Cases — ${siteConfig.name}`,
  description:
    'Explore realistic study scenarios: preparing for midterm exams, working through photographed textbook equations, generating flashcards, and commuting with voice overviews.',
  alternates: {
    canonical: `${siteConfig.url}/use-cases`,
  },
};

export default async function UseCasesPage() {
  const session = await getSession();
  const isLoggedIn = !!session?.user;

  return (
    <PageShell
      title="Realistic Study Workflows"
      intro="See how students, researchers, and self-directed learners use Learning Partner to transform static PDFs and notes into active mastery."
      badge="Example Scenarios"
      isLoggedIn={isLoggedIn}
      maxWidth="xl"
    >
      <UseCasesClient isLoggedIn={isLoggedIn} />
    </PageShell>
  );
}
