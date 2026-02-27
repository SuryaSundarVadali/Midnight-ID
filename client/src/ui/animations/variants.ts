/**
 * Framer Motion Animation Variants
 * Reusable animation presets for consistent UX
 */

import { Variants, Transition } from 'framer-motion';

// Transitions
export const transitions = {
  fast: { duration: 0.15, ease: 'easeInOut' } as Transition,
  normal: { duration: 0.2, ease: 'easeInOut' } as Transition,
  slow: { duration: 0.3, ease: 'easeInOut' } as Transition,
  spring: { type: 'spring', stiffness: 300, damping: 30 } as Transition,
  bounce: { type: 'spring', stiffness: 400, damping: 10 } as Transition,
};

// Fade animations
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: transitions.normal,
  },
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1,
    y: 0,
    transition: transitions.normal,
  },
};

export const fadeInDown: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: { 
    opacity: 1,
    y: 0,
    transition: transitions.normal,
  },
};

// Scale animations
export const scaleIn: Variants = {
  hidden: { scale: 0.9, opacity: 0 },
  visible: { 
    scale: 1,
    opacity: 1,
    transition: transitions.spring,
  },
};

export const scaleInBounce: Variants = {
  hidden: { scale: 0.8, opacity: 0 },
  visible: { 
    scale: 1,
    opacity: 1,
    transition: transitions.bounce,
  },
};

// Slide animations
export const slideInFromRight: Variants = {
  hidden: { x: 100, opacity: 0 },
  visible: { 
    x: 0,
    opacity: 1,
    transition: transitions.normal,
  },
};

export const slideInFromLeft: Variants = {
  hidden: { x: -100, opacity: 0 },
  visible: { 
    x: 0,
    opacity: 1,
    transition: transitions.normal,
  },
};

export const slideInFromBottom: Variants = {
  hidden: { y: 100, opacity: 0 },
  visible: { 
    y: 0,
    opacity: 1,
    transition: transitions.normal,
  },
};

// Button hover/tap animations
export const buttonVariants: Variants = {
  idle: { scale: 1 },
  hover: { 
    scale: 1.02,
    transition: transitions.fast,
  },
  tap: { 
    scale: 0.98,
    transition: transitions.fast,
  },
};

// Card hover animations
export const cardVariants: Variants = {
  idle: { 
    y: 0,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
  },
  hover: { 
    y: -4,
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
    transition: transitions.normal,
  },
};

// Modal animations
export const modalBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: 0.2 },
  },
  exit: { 
    opacity: 0,
    transition: { duration: 0.2 },
  },
};

export const modalContentVariants: Variants = {
  hidden: { scale: 0.9, opacity: 0, y: 20 },
  visible: { 
    scale: 1,
    opacity: 1,
    y: 0,
    transition: transitions.spring,
  },
  exit: { 
    scale: 0.9,
    opacity: 0,
    y: 20,
    transition: transitions.normal,
  },
};

// Mobile menu animations
export const mobileMenuVariants: Variants = {
  closed: { x: '100%' },
  open: { 
    x: 0,
    transition: transitions.normal,
  },
};

// Stagger children animations
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: transitions.normal,
  },
};

// Loading spinner
export const spinnerVariants: Variants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// Pulse animation (for loading states)
export const pulseVariants: Variants = {
  animate: {
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Success checkmark animation
export const checkmarkVariants: Variants = {
  hidden: { 
    pathLength: 0,
    opacity: 0,
  },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.5, ease: 'easeInOut' },
      opacity: { duration: 0.2 },
    },
  },
};

// Progress bar animation
export const progressBarVariants: Variants = {
  initial: { scaleX: 0, originX: 0 },
  animate: (progress: number) => ({
    scaleX: progress / 100,
    transition: transitions.normal,
  }),
};

// Notification toast animations
export const toastVariants: Variants = {
  hidden: { 
    x: 400,
    opacity: 0,
  },
  visible: { 
    x: 0,
    opacity: 1,
    transition: transitions.spring,
  },
  exit: { 
    x: 400,
    opacity: 0,
    transition: transitions.normal,
  },
};

// Page transition animations
export const pageTransition: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1,
    y: 0,
    transition: transitions.slow,
  },
  exit: { 
    opacity: 0,
    y: -20,
    transition: transitions.fast,
  },
};

// Glow effect animation
export const glowVariants: Variants = {
  idle: {
    boxShadow: '0 0 0 rgba(0, 102, 255, 0)',
  },
  active: {
    boxShadow: '0 0 20px rgba(0, 102, 255, 0.5)',
    transition: {
      duration: 0.3,
      ease: 'easeInOut',
    },
  },
};

// Helper function to create custom stagger animations
export const createStaggerVariants = (staggerDelay: number = 0.1): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: staggerDelay,
    },
  },
});

// Helper function for custom fade animations
export const createFadeVariants = (
  direction: 'up' | 'down' | 'left' | 'right' | 'none' = 'none',
  distance: number = 20
): Variants => {
  const getTransform = () => {
    switch (direction) {
      case 'up': return { y: distance };
      case 'down': return { y: -distance };
      case 'left': return { x: distance };
      case 'right': return { x: -distance };
      default: return {};
    }
  };

  return {
    hidden: { 
      opacity: 0,
      ...getTransform(),
    },
    visible: { 
      opacity: 1,
      y: 0,
      x: 0,
      transition: transitions.normal,
    },
  };
};

export default {
  transitions,
  fadeIn,
  fadeInUp,
  fadeInDown,
  scaleIn,
  scaleInBounce,
  slideInFromRight,
  slideInFromLeft,
  slideInFromBottom,
  buttonVariants,
  cardVariants,
  modalBackdropVariants,
  modalContentVariants,
  mobileMenuVariants,
  staggerContainer,
  staggerItem,
  spinnerVariants,
  pulseVariants,
  checkmarkVariants,
  progressBarVariants,
  toastVariants,
  pageTransition,
  glowVariants,
  createStaggerVariants,
  createFadeVariants,
};
