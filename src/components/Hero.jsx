import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import SocialLinks from './SocialLinks';

export default function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-surface-muted pt-12 pb-16 dark:bg-surface-dark-muted md:pt-16 md:pb-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rotate-12 rounded-[3rem] bg-white/70 dark:bg-white/[0.03]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 -rotate-12 rounded-[3rem] bg-white/60 dark:bg-white/[0.02]"
      />

      <div className="section-container relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-ink-muted dark:text-slate-400">
              HELLO, I’M
            </p>

            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-ink-primary dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
              {PROFILE.firstName}{' '}
              <span className="text-brand-deep dark:text-brand">{PROFILE.lastName}</span>
            </h1>

            <p className="mt-2 text-2xl font-medium tracking-tight text-ink-secondary dark:text-slate-300 sm:text-3xl">
              {PROFILE.role}
            </p>

            <p className="mt-5 max-w-xl text-base leading-7 text-ink-muted dark:text-slate-400">
              {PROFILE.heroBio}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-ink-primary shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary dark:focus-visible:outline-brand"
              >
                View My Work
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-6 py-3.5 text-sm font-bold text-ink-primary transition hover:-translate-y-0.5 hover:border-ink-primary/40 hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:hover:border-brand/60 dark:hover:bg-slate-800"
              >
                Hire Me
                <Mail className="h-4 w-4" />
              </a>
            </div>

            <SocialLinks className="mt-8" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative flex items-center justify-center lg:col-span-6"
          >
            <div className="relative mx-auto w-full max-w-[360px] sm:max-w-[400px]">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rotate-6 rounded-[2.25rem] bg-brand shadow-glow"
              />

              <div className="relative overflow-hidden rounded-[2rem] border-4 border-white bg-[#ECEEF1] shadow-float dark:border-slate-800">
                <img
                  src={PROFILE.heroPortrait}
                  alt={`${PROFILE.fullName}, ${PROFILE.role}`}
                  width={1024}
                  height={1500}
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover object-top"
                />
              </div>
            </div>

            <a
              href="#skills"
              aria-label="Scroll down to skills"
              className="absolute -bottom-6 right-0 hidden flex-col items-center gap-2 text-xs font-semibold tracking-wider text-ink-muted transition hover:text-ink-primary dark:text-slate-400 dark:hover:text-white lg:flex"
            >
              <span className="h-6 w-px bg-gray-300 dark:bg-slate-700" />
              <span className="text-center leading-tight">
                Scroll
                <br />
                Down
              </span>
              <ArrowDown className="h-4 w-4 text-ink-primary dark:text-brand" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
