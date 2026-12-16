'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

const LOADING_MESSAGES = [
  'Loading...',
  'Preparing your workspace...',
  'Syncing your sources...',
  'Almost ready...',
];

export default function Loading() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="min-h-[100dvh] w-full bg-background flex flex-col items-center justify-center p-6 select-none"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" aria-hidden="true" />
        <p
          key={messageIndex}
          className="text-sm font-display font-medium text-muted-foreground tracking-tight animate-in fade-in duration-300"
        >
          {LOADING_MESSAGES[messageIndex]}
        </p>
      </div>
    </div>
  );
}
