import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ABOUT_HIGHLIGHTS, KEY_METRICS, PROFILE } from '../data/portfolioData';

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-surface-muted py-20 dark:bg-surface-dark-muted md:py-24"
    >
      <div className="section-container">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Organic Portrait */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="relative mx-auto w-full max-w-[420px] lg:col-span-5"
          >
            {/* #FFC71E accent silhouette peeking right */}
            <div
              aria-hidden="true"
              className="portrait-blob absolute -right-4 top-10 h-[78%] w-[78%] rotate-12 bg-brand"
            />

            {/* Organic masked portrait */}
            <div className="portrait-blob relative z-10 overflow-hidden border-4 border-white bg-[#ECEEF1] shadow-float dark:border-slate-800">
              <img
                src={PROFILE.aboutPortrait}
                alt={`Portrait of ${PROFILE.fullName}, ${PROFILE.role}`}
                width={893}
                height={1200}
                loading="lazy"
                decoding="async"
                className="aspect-square w-full object-cover object-top"
              />
            </div>
          </motion.div>

          {/* Right Column: Narrative, Metrics, CTA */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="relative lg:col-span-7"
          >
            {/* Decorative dot grid */}
            <div
              aria-hidden="true"
              className="dot-pattern pointer-events-none absolute right-0 top-0 hidden h-20 w-24 sm:block"
            />

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-text dark:text-brand">
              ABOUT ME
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-primary dark:text-white md:text-4xl">
              I’m {PROFILE.fullName}
            </h2>
            <p className="mt-1 text-xl font-medium text-ink-secondary dark:text-slate-300 md:text-2xl">
              {PROFILE.role}
            </p>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-ink-muted dark:text-slate-400 md:text-base">
              {PROFILE.aboutBio}
            </p>

            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {ABOUT_HIGHLIGHTS.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-ink-secondary dark:text-slate-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep dark:text-brand" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {/* Inline 3-Metric Row */}
            <div className="mt-8 grid grid-cols-3 gap-4 border-y border-gray-200/80 py-6 dark:border-slate-800">
              {KEY_METRICS.map((metric) => (
                <div key={metric.label}>
                  <p className="text-2xl font-extrabold tracking-tight text-ink-primary dark:text-white sm:text-3xl">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-ink-muted dark:text-slate-400 sm:text-sm">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-ink-primary shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary dark:focus-visible:outline-brand"
              >
                Let’s Work Together
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
