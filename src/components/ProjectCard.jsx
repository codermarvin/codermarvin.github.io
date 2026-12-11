import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Smartphone } from 'lucide-react';

export default function ProjectCard({ project, index }) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(project.image) && !imgError;
  const hasLink = Boolean(project.link);

  const fitClass =
    project.imageFit === 'contain'
      ? 'h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105'
      : project.imageFit === 'cover-top'
        ? 'h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105'
        : 'h-full w-full object-cover transition-transform duration-500 group-hover:scale-105';

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/70 hover:shadow-card-hover dark:border-slate-800 dark:bg-surface-dark-card dark:hover:border-brand/60"
    >
      {/* 16:10 Visual Preview Header */}
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden ${
          showImage
            ? project.imageBg || 'bg-gray-100 dark:bg-slate-800'
            : 'bg-brand-soft dark:bg-slate-800'
        }`}
      >
        {showImage ? (
          <img
            src={project.image}
            alt={`${project.name} - ${project.type} app preview`}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className={fitClass}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-ink-primary shadow-sm">
              <Smartphone className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-ink-primary dark:text-white">
                {project.name}
              </p>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-text dark:text-brand">
                {project.type}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold tracking-tight text-ink-primary transition-colors group-hover:text-brand-text dark:text-white dark:group-hover:text-brand">
                {hasLink ? (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-brand"
                  >
                    {project.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  project.name
                )}
              </h3>
              <p className="mt-0.5 text-xs font-medium text-ink-muted dark:text-slate-400">
                {project.type}
              </p>
            </div>

            {hasLink && (
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-surface-muted text-ink-primary transition-all duration-200 group-hover:border-brand group-hover:bg-brand dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:group-hover:border-brand dark:group-hover:bg-brand dark:group-hover:text-ink-primary"
              >
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            )}
          </div>

          <p className="mt-3 text-sm leading-6 text-ink-muted dark:text-slate-400">
            {project.description}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5 pt-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-ink-secondary dark:bg-slate-800 dark:text-slate-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
