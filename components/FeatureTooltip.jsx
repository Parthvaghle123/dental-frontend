"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Caveat } from 'next/font/google';

const caveat = Caveat({ subsets: ['latin'], weight: '700' });

const FeatureTooltip = ({ text, direction = 'right', position = 'top', className = '' }) => {
  const parentVariants = {
    hidden: { opacity: 0, scale: 0.8, rotate: direction === 'left' ? 10 : -10 },
    visible: {
      opacity: 1,
      scale: 1,
      rotate: 0,
      transition: { duration: 0.6, type: 'spring', stiffness: 100 }
    }
  };

  const arrowPath1Variants = {
    hidden: { pathLength: 0 },
    visible: {
      pathLength: 1,
      transition: { duration: 0.7, delay: 0.3, ease: "easeOut" }
    }
  };

  const arrowPath2Variants = {
    hidden: { pathLength: 0 },
    visible: {
      pathLength: 1,
      transition: { duration: 0.4, delay: 0.8, ease: "easeOut" }
    }
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      variants={parentVariants}
      viewport={{ once: false, amount: 0.2 }}
      className={`absolute flex flex-col items-center pointer-events-none !z-[999] ${className}`}
      style={{ zIndex: 999 }}
    >
      {position === 'bottom' && (
        <svg
          width="70"
          height="70"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`text-slate-700 mb-0 scale-y-[-1] overflow-visible ${direction === 'left' ? 'scale-x-[-1]' : ''}`}
          style={{ filter: 'drop-shadow(2px 2px 0px rgba(255,255,255,0.9))' }}
        >
          <motion.path
            variants={arrowPath1Variants}
            d="M15,20 Q60,10 85,75"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <motion.path
            variants={arrowPath2Variants}
            d="M65,75 L85,75 L75,50"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      )}
      <div className={`text-slate-700 text-xl md:text-2xl font-bold tracking-wider rotate-[-5deg] ${caveat.className}`} style={{ textShadow: '2px 2px 0px rgba(255,255,255,0.9), -2px -2px 0px rgba(255,255,255,0.9), 2px -2px 0px rgba(255,255,255,0.9), -2px 2px 0px rgba(255,255,255,0.9)' }}>
        {text}
      </div>
      {position === 'top' && (
        <svg
          width="70"
          height="70"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`text-slate-700 -mt-2 overflow-visible ${direction === 'left' ? 'scale-x-[-1]' : ''}`}
          style={{ filter: 'drop-shadow(2px 2px 0px rgba(255,255,255,0.9))' }}
        >
          <motion.path
            variants={arrowPath1Variants}
            d="M15,20 Q60,10 85,75"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <motion.path
            variants={arrowPath2Variants}
            d="M65,75 L85,75 L75,50"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      )}
    </motion.div>
  );
};

export default FeatureTooltip;
