import React from 'react';
import { cn } from '@/lib/utils';

export interface BrandMarkProps {
  className?: string;
}

/**
 * Official Learning Partner app icon mark from brand-kit (learning-partner-app-icon.svg).
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      className={cn('shrink-0', className)}
      aria-hidden="true"
    >
      <title>Learning Partner</title>
      <rect width="256" height="256" rx="57.6" fill="#7C3AED" />
      <g transform="translate(30.34 30.34) scale(0.763)" fill="#ffffff">
        <path
          fill="#ffffff"
          d="M134 24.17V110H86V223.14A104 104 0 0 1 134 24.17Z"
        />
        <path
          fill="#ffffff"
          transform="rotate(180 128 128)"
          d="M134 24.17V110H86V223.14A104 104 0 0 1 134 24.17Z"
        />
      </g>
    </svg>
  );
}
