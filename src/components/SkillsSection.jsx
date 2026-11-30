import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Cloud, Layers, Smartphone, Sparkles } from 'lucide-react';
import { ALL_SKILLS, FEATURED_SKILLS } from '../data/portfolioData';

const iconMap = {
  smartphone: Smartphone,
  layers: Layers,
  cloud: Cloud,
  sparkles: Sparkles,
};

export default function SkillsSection() {
  return (
    <section id="skills" className="bg-white py-20 dark:bg-surface-dark md:py-24">
      <div className="section-container">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-4"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-text dark:text-brand">
              MY SKILLS
            </p>
            <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink-primary dark:text-white">
              Mobile Skills That Bring Ideas to Life
            </h2>
            <p className="mt-4 text-sm leading-7 text-ink-muted dark:text-slate-400">
              I combine Flutter, clean architecture, and AI-assisted workflows to ship fast,
              maintainable iOS and Android applications.
            </p>

            <a
              href="#experience"
              className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-brand px-5 py-2.5 text-sm font-bold text-ink-primary transition hover:bg-brand dark:text-brand dark:hover:text-ink-primary"
            >
              Explore Experience
              <ArrowRight className="h-4 w-4" />
            </a>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8 xl:grid-cols-4">
            {FEATURED_SKILLS.map((skill, index) => {
              const Icon = iconMap[skill.icon] || Smartphone;
              return (
                <motion.div
                  key={skill.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: index * 0.06 }}
                  className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover dark:border-slate-800 dark:bg-surface-dark-card dark:hover:border-brand/40"
                >
                  <div>
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${skill.accentClass}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-base font-bold text-ink-primary dark:text-white">
                      {skill.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-ink-muted dark:text-slate-400">
                      {skill.category}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${skill.level}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.15 + index * 0.08 }}
                        className="h-full rounded-full bg-brand"
                      />
                    </div>
                    <span className="text-xs font-bold text-ink-secondary dark:text-slate-300">
                      {skill.level}%
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="mt-12 rounded-2xl border border-gray-100 bg-surface-muted/80 p-6 dark:border-slate-800 dark:bg-surface-dark-muted"
        >
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-ink-muted dark:text-slate-400">
            Full Production Stack
          </p>
          <div className="flex flex-wrap gap-2.5">
            {ALL_SKILLS.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-secondary transition hover:border-brand hover:bg-brand-soft dark:border-slate-700 dark:bg-surface-dark-card dark:text-slate-200 dark:hover:border-brand dark:hover:bg-brand/15 dark:hover:text-brand"
              >
                {skill}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
