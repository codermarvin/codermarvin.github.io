import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

export default function CtaBanner() {
  return (
    <section id="contact" className="bg-white py-16 dark:bg-surface-dark md:py-20">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-[2rem] bg-surface-dark px-8 py-12 text-white shadow-float dark:border dark:border-brand/25 dark:bg-surface-dark-card md:px-14 md:py-16"
        >
          {/* Organic #FFC71E corner accents inspired by the reference banner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rotate-45 rounded-[2.5rem] bg-brand/30 blur-sm"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-10 h-44 w-44 rotate-12 rounded-[2rem] bg-brand/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-12 h-56 w-56 -rotate-12 rounded-[2.5rem] bg-brand/35 blur-sm"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-12 h-40 w-40 rotate-45 rounded-[2rem] bg-brand/20"
          />

          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">
                LET’S TALK
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white md:text-4xl">
                Got a project in mind?
              </h2>
              <p className="mt-3 text-sm leading-7 text-gray-300 md:text-base">
                I’m always open to Flutter, mobile engineering, and cross-platform development
                opportunities. Let’s build something impactful together.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 text-sm font-bold text-ink-primary shadow-glow transition hover:-translate-y-0.5 hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Contact Me
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
