import React from 'react';
import { motion } from 'framer-motion';

export default function ExperienceCard({ item, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-6 shadow-card transition-all duration-300 hover:border-brand/70 hover:shadow-card-hover dark:border-slate-800 dark:bg-surface-dark-card dark:hover:border-brand/60"
    >
      <div>
        <div className="mb-3 inline-flex rounded-full bg-brand/25 px-3 py-1 text-xs font-bold text-ink-primary dark:bg-brand/20 dark:text-brand">
          {item.years}
        </div>

        <h3 className="text-lg font-bold tracking-tight text-ink-primary dark:text-white">
          {item.title}
        </h3>
        <p className="mt-0.5 text-sm font-semibold text-brand-text dark:text-brand">
          {item.company}
        </p>

        <p className="mt-3 text-sm leading-7 text-ink-muted dark:text-slate-400">{item.summary}</p>
      </div>

      {item.projects?.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4 dark:border-slate-800">
          {item.projects.map((project) => (
            <span
              key={project}
              className="rounded-full border border-gray-200 bg-surface-muted px-3 py-1 text-xs font-semibold text-ink-secondary dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              {project}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}
