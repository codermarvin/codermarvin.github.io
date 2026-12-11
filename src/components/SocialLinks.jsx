import React from 'react';
import { Apple, Github, Linkedin, Play } from 'lucide-react';
import { SOCIAL_LINKS } from '../data/portfolioData';

const iconById = {
  github: Github,
  linkedin: Linkedin,
  'google-play': Play,
  'app-store': Apple,
};

export default function SocialLinks({ size = 'md', className = '' }) {
  const sizeClass =
    size === 'sm'
      ? 'h-9 w-9 border-gray-200 dark:border-slate-700'
      : 'h-10 w-10 border-gray-200 bg-white shadow-sm hover:-translate-y-0.5 dark:border-slate-700 dark:bg-slate-800/80';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {SOCIAL_LINKS.map(({ id, label, href }) => {
        const Icon = iconById[id];
        if (!Icon) return null;

        return (
          <a
            key={id}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in a new tab)`}
            title={label}
            className={`inline-flex items-center justify-center rounded-full border text-ink-primary transition hover:border-brand hover:bg-brand/20 dark:text-slate-200 dark:hover:border-brand dark:hover:bg-brand/20 dark:hover:text-brand ${sizeClass}`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </a>
        );
      })}
    </div>
  );
}
