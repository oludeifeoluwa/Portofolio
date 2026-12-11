import React from 'react';
import { motion, Variants } from 'framer-motion';

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_IN: [number, number, number, number] = [0.7, 0, 0.84, 0];

const letterVariants: Variants = {
  hidden: { y: '115%', rotate: 8 },
  visible: { y: '0%', rotate: 0, transition: { duration: 0.85, ease: EASE_OUT } },
  exit: { y: '-115%', rotate: -4, transition: { duration: 0.38, ease: EASE_IN } },
};

const wordVariants: Variants = {
  hidden: { y: '110%' },
  visible: { y: '0%', transition: { duration: 0.9, ease: EASE_OUT } },
  exit: { y: '-110%', transition: { duration: 0.35, ease: EASE_IN } },
};

/**
 * A title whose letters rise out of a mask one after another.
 * Must sit inside a motion parent that drives hidden / visible / exit.
 */
export const KineticLetters: React.FC<{ text: string; stagger?: number }> = ({ text, stagger = 0.028 }) => {
  const words = text.split(' ');
  let index = 0;
  return (
    <motion.span
      className="inline"
      variants={{
        visible: { transition: { staggerChildren: stagger } },
        exit: { transition: { staggerChildren: stagger / 3 } },
      }}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, w) => (
        <React.Fragment key={w}>
          <span className="mask-line whitespace-nowrap" aria-hidden="true">
            {word.split('').map((char) => {
              index++;
              return (
                <motion.span key={index} className="inline-block will-change-transform" variants={letterVariants}>
                  {char}
                </motion.span>
              );
            })}
          </span>
          {w < words.length - 1 ? <span aria-hidden="true"> </span> : null}
        </React.Fragment>
      ))}
    </motion.span>
  );
};

/** Words rise one after another, for sentences that need to wrap naturally. */
export const KineticWords: React.FC<{ text: string; stagger?: number }> = ({ text, stagger = 0.045 }) => {
  const words = text.split(' ');
  return (
    <motion.span
      className="inline"
      variants={{
        visible: { transition: { staggerChildren: stagger } },
        exit: { transition: { staggerChildren: stagger / 4 } },
      }}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <React.Fragment key={i}>
          <span className="mask-line" aria-hidden="true">
            <motion.span className="inline-block will-change-transform" variants={wordVariants}>
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 ? <span aria-hidden="true"> </span> : null}
        </React.Fragment>
      ))}
    </motion.span>
  );
};
