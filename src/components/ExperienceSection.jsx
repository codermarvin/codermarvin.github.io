import React from 'react';
import { GraduationCap } from 'lucide-react';
import SectionTitle from './SectionTitle';
import ExperienceCard from './ExperienceCard';
import { EDUCATION, EXPERIENCE } from '../data/portfolioData';

export default function ExperienceSection() {
  return (
    <section
      id="experience"
      className="bg-surface-muted py-20 dark:bg-surface-dark-muted md:py-24"
    >
      <div className="section-container">
        <SectionTitle
          eyebrow="CAREER JOURNEY"
          title="20+ Years of Software Development"
          subtitle="A progression from enterprise systems leadership into senior cross-platform Flutter engineering."
        />

        <div className="grid gap-6 md:grid-cols-2">
          {EXPERIENCE.map((item, index) => (
            <ExperienceCard key={`${item.company}-${index}`} item={item} index={index} />
          ))}
        </div>

        {/* Education Card */}
        <div className="mt-10 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-surface-dark-card md:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/25 text-ink-primary dark:bg-brand/20 dark:text-brand">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-text dark:text-brand">
                EDUCATION
              </p>
              <h3 className="mt-1 text-lg font-bold text-ink-primary dark:text-white md:text-xl">
                {EDUCATION.degree}
              </h3>
              <p className="mt-1 text-sm font-medium text-ink-muted dark:text-slate-400">
                {EDUCATION.school}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
