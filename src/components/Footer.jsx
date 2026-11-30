import React from 'react';
import { BrandMark } from './Navbar';
import SocialLinks from './SocialLinks';
import { NAV_LINKS, PROFILE } from '../data/portfolioData';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200/80 bg-white dark:border-slate-800/80 dark:bg-surface-dark">
      <div className="section-container py-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <BrandMark />

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2" aria-label="Footer">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className="text-sm font-medium text-ink-muted transition-colors hover:text-ink-primary dark:text-slate-400 dark:hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <SocialLinks size="sm" className="gap-2.5" />
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-gray-100 pt-6 text-xs text-ink-muted dark:border-slate-800/80 dark:text-slate-400 sm:flex-row sm:items-center">
          <p>© {year} {PROFILE.fullName}. All rights reserved.</p>
          <p>{PROFILE.role} • {PROFILE.email}</p>
        </div>
      </div>
    </footer>
  );
}
