import React from 'react';
import { PROFILE } from '../../data/profileData';
import { LiquidImage } from '../motion/LiquidImage';
import { RevealHeading } from '../motion/RevealHeading';
import { useSectionLink } from '../common/Nav';

const FACTS = [
  { label: 'Studying', value: `BSc Software Engineering, ${PROFILE.university}, 2023 to 2027` },
  { label: 'For data', value: 'Excel, Power Query, Google Sheets, SQL, Python with pandas' },
  { label: 'For building', value: 'React, TypeScript, Firebase, n8n, Git' },
];

/** Who is behind the work: one picture and a few plain facts. */
export const AboutSection: React.FC = () => {
  const toSection = useSectionLink();
  return (
    <section id="about" aria-labelledby="about-heading" className="panel py-24 sm:py-36">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:items-center">
        <LiquidImage
          src="/assets/portrait.jpg"
          alt="Portrait of Olude Ifeoluwa"
          className="aspect-[4/5] w-full max-w-[520px] rounded-[20px] lg:col-span-5"
          imgClassName="object-bottom"
        />
        <div className="lg:col-span-6 lg:col-start-7">
          <RevealHeading id="about-heading" text="I study software and work with data" className="text-paper max-w-[15ch]" />
          <p className="mt-6 max-w-[48ch] leading-relaxed text-haze">
            I clean datasets, build Excel dashboards, and use SQL and Python to find out what the numbers say. I also build web products, so I can
            take an idea from a spreadsheet to something people use.
          </p>
          <dl className="mt-10 space-y-5">
            {FACTS.map((fact) => (
              <div key={fact.label} className="grid gap-1 sm:grid-cols-[8em_1fr]">
                <dt className="text-haze">{fact.label}</dt>
                <dd className="text-paper">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <button type="button" data-cell className="btn-signal mt-10 cursor-pointer" onClick={() => toSection('contact')}>
            Get in touch
          </button>
        </div>
      </div>
    </section>
  );
};
