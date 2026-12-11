import React from 'react';
import { motion } from 'framer-motion';
import { KineticLetters } from './KineticText';

/** A section heading whose letters rise into place the first time it scrolls into view. */
export const RevealHeading: React.FC<{ text: string; className?: string; style?: React.CSSProperties; id?: string }> = ({
  text,
  className = '',
  style,
  id,
}) => (
  <motion.h2
    id={id}
    className={`display ${className}`}
    style={style}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, margin: '0px 0px -12% 0px' }}
  >
    <KineticLetters text={text} />
  </motion.h2>
);
