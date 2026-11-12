import React from 'react';
import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/PageShell';
import { siteConfig } from '@/config/site';
import { getSession } from '@/lib/auth/session';
import { PricingClient } from './PricingClient';

export const metadata: Metadata = {
  title: `Pricing & Cost Guide — ${siteConfig.name}`,
  description:
    'Learning Partner charges $0 platform fees. Learn about our Bring Your Own AI cost model and direct provider pricing.',
  alternates: {
    canonical: `${siteConfig.url}/pricing`,
  },
};

export default async function PricingPage() {
  const session = await getSession();
  const isLoggedIn = !!session?.user;

  return (
    <PageShell
      title="Zero Platform Fees. Real Transparency."
      intro="Learning Partner does not charge software subscription fees. You bring your own AI keys or connect your existing subscriptions, paying provider wholesale rates directly."
      badge="Transparent BYOK Cost Model"
      isLoggedIn={isLoggedIn}
      maxWidth="xl"
    >
      <PricingClient isLoggedIn={isLoggedIn} />
    </PageShell>
  );
}
