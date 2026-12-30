import React from 'react';
import { motion } from 'framer-motion';
interface EvolveLogoMarkProps {
  size?: number;
  animate?: boolean;
  className?: string;
}
export default function EvolveLogoMark({ size = 48, animate = true, className = '' }: EvolveLogoMarkProps) {
  const Wrapper = animate ? motion.div : 'div';
  const animProps = animate
    ? {
        initial: { scale: 0.8, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        transition: { duration: 0.5, ease: 'easeOut' as const },
      }
    : {};
  return (
    <Wrapper
      className={`relative flex-shrink-0 ${className}`}
      style={{ width: size, height: size }}
      {...animProps}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="48" height="48" rx="12" fill="url(#logo-grad)" />
        {/* Hexagonal node cluster — robotics/AI identity */}
        <polygon
          points="24,6 30,10 30,18 24,22 18,18 18,10"
          stroke="white"
          strokeWidth="1.5"
          fill="rgba(167,139,250,0.3)"
        />
        <polygon
          points="15,20 21,24 21,32 15,36 9,32 9,24"
          stroke="white"
          strokeWidth="1.5"
          fill="rgba(167,139,250,0.2)"
        />
        <polygon
          points="33,20 39,24 39,32 33,36 27,32 27,24"
          stroke="white"
          strokeWidth="1.5"
          fill="rgba(167,139,250,0.2)"
        />
        {/* Connecting trace lines */}
        <line x1="21" y1="18" x2="21" y2="24" stroke="rgba(233,213,255,0.7)" strokeWidth="1.5" />
        <line x1="27" y1="18" x2="27" y2="24" stroke="rgba(233,213,255,0.7)" strokeWidth="1.5" />
        <line x1="15" y1="28" x2="27" y2="28" stroke="rgba(233,213,255,0.4)" strokeWidth="1" />
        {/* Center nodes */}
        <circle cx="24" cy="14" r="2" fill="white" opacity="0.9" />
        <circle cx="15" cy="28" r="2" fill="white" opacity="0.7" />
        <circle cx="33" cy="28" r="2" fill="white" opacity="0.7" />
        <defs>
          <linearGradient id="logo-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8c2c80" />
            <stop offset="100%" stopColor="#641b5b" />
          </linearGradient>
        </defs>
      </svg>
    </Wrapper>
  );
}
