import React, { useEffect, useRef, useState } from 'react';
import { Mail, Menu, X } from 'lucide-react';
import { NAV_LINKS, PROFILE } from '../data/portfolioData';

export function BrandMark({ compact = false }) {
  return (
    <a href="#top" className="group inline-flex items-center gap-3">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-ink-primary text-white shadow-sm transition-transform duration-200 group-hover:scale-105 dark:bg-slate-800 dark:ring-1 dark:ring-white/15">
        <span className="text-base font-extrabold tracking-tighter">
          M<span className="text-brand">A</span>
        </span>
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="text-sm font-bold tracking-tight text-ink-primary dark:text-white">
            {PROFILE.fullName}
          </p>
          <p className="text-xs font-medium text-ink-muted dark:text-slate-400">{PROFILE.role}</p>
        </div>
      )}
    </a>
  );
}

export default function Navbar() {
  const [activeId, setActiveId] = useState('top');
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(Boolean);
    if (!sections.length) return undefined;

    const visibleSections = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSections.set(entry.target.id, entry);
          } else {
            visibleSections.delete(entry.target.id);
          }
        });

        if (visibleSections.size === 0) return;

        const [best] = Array.from(visibleSections.values()).sort(
          (a, b) =>
            b.intersectionRect.height - a.intersectionRect.height ||
            b.intersectionRatio - a.intersectionRatio
        );

        if (best?.target?.id) {
          setActiveId(best.target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-surface-dark/90">
      <div className="section-container flex h-20 items-center justify-between gap-4">
        <BrandMark />

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                className={`relative py-1 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-ink-primary dark:text-white'
                    : 'text-ink-muted hover:text-ink-primary dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {link.label}
                <span
                  className={`absolute inset-x-0 -bottom-1 h-[3px] rounded-full bg-brand transition-transform duration-200 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="hidden md:block">
          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-ink-primary shadow-sm transition hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary dark:focus-visible:outline-brand"
          >
            Let’s Talk
            <Mail className="h-4 w-4" />
          </a>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-ink-primary transition hover:bg-gray-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-gray-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-surface-dark md:hidden"
        >
          <nav className="flex flex-col gap-3" aria-label="Mobile">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand/20 text-ink-primary dark:text-brand'
                      : 'text-ink-muted hover:bg-gray-50 hover:text-ink-primary dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href={`mailto:${PROFILE.email}`}
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold text-ink-primary transition hover:bg-brand-hover"
            >
              Let’s Talk
              <Mail className="h-4 w-4" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
