import React from 'react';
import { WorkStage } from '../components/stage/WorkStage';
import { DataSection } from '../components/sections/DataSection';
import { RecordShelf } from '../components/sections/RecordShelf';
import { AboutSection } from '../components/sections/AboutSection';
import { Recognition } from '../components/sections/Recognition';
import { CvBook } from '../components/sections/CvBook';
import { ContactSection } from '../components/sections/ContactSection';

export const HomePage: React.FC = () => (
  <main>
    <WorkStage />
    <DataSection />
    <RecordShelf />
    <AboutSection />
    <Recognition />
    <CvBook />
    <ContactSection />
  </main>
);
