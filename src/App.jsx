import React from 'react';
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
    <div className="min-h-screen bg-white text-ink-primary dark:bg-surface-dark dark:text-white">
      <Navbar />

      <main>
        <Hero />
        <SkillsSection />
        <AboutSection />
        <ProjectsSection />
        <ExperienceSection />
        <CtaBanner />
      </main>

      <Footer />
    </div>
  );
}
