import React from 'react';
import SectionTitle from './SectionTitle';
import ProjectCard from './ProjectCard';
import { PROJECTS } from '../data/portfolioData';

export default function ProjectsSection() {
  return (
    <section id="projects" className="bg-white py-20 dark:bg-surface-dark md:py-24">
      <div className="section-container">
        <SectionTitle
          eyebrow="MY PORTFOLIO"
          title="Featured Projects"
          subtitle="Production-ready mobile applications spanning pet care, health & wellness, insurance, sports, rewards marketplaces, and localized utilities."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((project, index) => (
            <ProjectCard key={project.name} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
