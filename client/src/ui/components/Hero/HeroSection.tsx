import React from 'react';
import { motion } from 'framer-motion';
import Button from '../Button/Button';
import { fadeIn, fadeInUp, staggerContainer, staggerItem } from '../../animations/variants';

interface HeroSectionProps {
  onGetStarted?: () => void;
  onLearnMore?: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  onGetStarted,
  onLearnMore,
}) => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background-primary">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Large center circle */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.1 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full border border-border-primary"
        />
        
        {/* Medium circle */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.08 }}
          transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-border-primary"
        />
        
        {/* Small circle */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.05 }}
          transition={{ duration: 1, delay: 0.4, ease: 'easeOut' }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-border-primary"
        />

        {/* Scattered decorative circles */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.05 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="absolute top-20 left-20 w-32 h-32 rounded-full border border-blue-primary/20"
        />
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.05 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="absolute bottom-32 right-40 w-24 h-24 rounded-full border border-blue-primary/20"
        />

        {/* Yellow asterisk decorative element */}
        <motion.svg
          initial={{ opacity: 0, rotate: -45 }}
          animate={{ opacity: 0.2, rotate: 0 }}
          transition={{ duration: 1, delay: 0.7 }}
          className="absolute top-24 right-32 w-16 h-16 text-yellow-primary"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 2l2.4 7.2H22l-6 4.8 2.4 7.2L12 16.8l-6.4 4.4L8 14 2 9.2h7.6z" />
        </motion.svg>

        {/* Blue glow effect */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-blue-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-yellow-primary/5 rounded-full blur-3xl" />
      </div>

      {/* Content */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
      >
        {/* Label */}
        <motion.div
          variants={staggerItem}
          className="mb-6"
        >
          <span className="inline-block text-micro uppercase tracking-label font-medium text-text-muted bg-background-card px-4 py-2 rounded-full border border-border-primary">
            Privacy-Preserving Identity
          </span>
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          variants={staggerItem}
          className="text-hero-mobile md:text-hero font-extrabold text-text-primary mb-6 leading-tight"
        >
          Verify Your Identity
          <br />
          <span className="bg-gradient-to-r from-blue-primary via-blue-light to-yellow-primary bg-clip-text text-transparent">
            Without Revealing Your Data
          </span>
        </motion.h1>

        {/* Tagline */}
        <motion.p
          variants={staggerItem}
          className="text-h6 md:text-h5 text-text-secondary mb-12 max-w-3xl mx-auto leading-relaxed"
        >
          Zero-knowledge proofs for Aadhaar verification on Midnight Network.
          <br className="hidden sm:block" />
          Prove your identity attributes without exposing personal information.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          variants={staggerItem}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
        >
          <Button
            variant="primary"
            size="large"
            onClick={onGetStarted}
            className="min-w-[200px] shadow-glow"
          >
            Get Started
          </Button>
          
          <Button
            variant="secondary"
            size="large"
            onClick={onLearnMore}
            className="min-w-[200px]"
          >
            Learn More
          </Button>
        </motion.div>

        {/* Feature Highlights */}
        <motion.div
          variants={staggerItem}
          className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left"
        >
          <FeatureCard
            icon={
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            }
            title="Zero-Knowledge Proofs"
            description="Verify attributes without revealing underlying data using cutting-edge ZK technology"
          />
          
          <FeatureCard
            icon={
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            }
            title="Privacy First"
            description="Your data never leaves your device. All processing happens locally in your browser"
          />
          
          <FeatureCard
            icon={
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            }
            title="Midnight Network"
            description="Built on Midnight's privacy-preserving blockchain for secure, decentralized verification"
          />
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 1, repeat: Infinity, repeatType: 'reverse' }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <svg 
            className="w-6 h-6 text-text-muted" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M19 14l-7 7m0 0l-7-7m7 7V3" 
            />
          </svg>
        </motion.div>
      </motion.div>
    </section>
  );
};

// Feature Card Component
interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description }) => {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="p-6 rounded-lg bg-background-card border border-border-primary hover:border-blue-primary/50 transition-all duration-200"
    >
      <div className="text-blue-primary mb-4">{icon}</div>
      <h3 className="text-h6 font-bold text-text-primary mb-2">{title}</h3>
      <p className="text-small text-text-secondary leading-relaxed">{description}</p>
    </motion.div>
  );
};

export default HeroSection;
