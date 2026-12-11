import React from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import SkillsSection from './components/SkillsSection';
import AboutSection from './components/AboutSection';
import ProjectsSection from './components/ProjectsSection';
import ExperienceSection from './components/ExperienceSection';
import CtaBanner from './components/CtaBanner';
import Footer from './components/Footer';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-ink-primary dark:bg-surface-dark dark:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink-primary focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-ink-primary"
        >
          Skip to main content
        </a>
        <Navbar />

        <main id="main-content">
          <Hero />
          <SkillsSection />
          <AboutSection />
          <ProjectsSection />
          <ExperienceSection />
          <CtaBanner />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
