import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../Button/Button';
import { fadeIn, mobileMenuVariants } from '../../animations/variants';
import midnightLogo from '../Images/MidnightID.png';

interface NavigationProps {
  onConnectWallet?: () => void;
  walletConnected?: boolean;
  walletAddress?: string;
}

const Navigation: React.FC<NavigationProps> = ({
  onConnectWallet,
  walletConnected = false,
  walletAddress,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Verify', href: '#verify' },
    { label: 'Documentation', href: '#documentation' },
    { label: 'About', href: '#about' },
    { label: 'FAQ', href: '#faq' },
  ];

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-background-primary/95 backdrop-blur-md shadow-lg border-b border-border-primary' 
          : 'bg-background-primary border-b border-border-primary'
      }`}
    >
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="flex items-center space-x-3"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-primary to-blue-light flex items-center justify-center p-1">
              <img
                src={midnightLogo}
                alt="Midnight-ID"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-xl font-bold text-text-primary">Midnight-ID</span>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link, index) => (
              <motion.a
                key={link.href}
                href={link.href}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-text-secondary hover:text-text-primary transition-colors duration-200 text-body font-medium relative group"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-primary group-hover:w-full transition-all duration-300" />
              </motion.a>
            ))}
          </div>

          {/* Wallet Connection */}
          <div className="hidden md:flex items-center space-x-4">
            {walletConnected && walletAddress ? (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-text-secondary text-small font-mono">
                  {truncateAddress(walletAddress)}
                </span>
              </div>
            ) : null}
            
            <Button
              variant={walletConnected ? 'secondary' : 'primary'}
              size="medium"
              onClick={onConnectWallet}
            >
              {walletConnected ? 'Connected' : 'Connect Wallet'}
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-text-primary focus:outline-none"
            aria-label="Toggle menu"
          >
            <svg 
              className="w-6 h-6" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M6 18L18 6M6 6l12 12" 
                />
              ) : (
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M4 6h16M4 12h16M4 18h16" 
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
            />

            {/* Menu Panel */}
            <motion.div
              variants={mobileMenuVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="fixed top-20 right-0 bottom-0 w-4/5 max-w-sm bg-background-card border-l border-border-primary z-50 overflow-y-auto"
            >
              <div className="p-6 space-y-6">
                {/* Mobile Navigation Links */}
                <div className="space-y-4">
                  {navLinks.map((link, index) => (
                    <motion.a
                      key={link.href}
                      href={link.href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-text-primary hover:text-blue-primary transition-colors duration-200 text-h6 font-medium py-2"
                    >
                      {link.label}
                    </motion.a>
                  ))}
                </div>

                {/* Mobile Wallet Section */}
                <div className="pt-6 border-t border-border-primary space-y-4">
                  {walletConnected && walletAddress && (
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                      <span className="text-text-secondary text-small font-mono">
                        {truncateAddress(walletAddress)}
                      </span>
                    </div>
                  )}
                  
                  <Button
                    variant={walletConnected ? 'secondary' : 'primary'}
                    size="large"
                    fullWidth
                    onClick={() => {
                      onConnectWallet?.();
                      setMobileMenuOpen(false);
                    }}
                  >
                    {walletConnected ? 'Connected' : 'Connect Wallet'}
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navigation;
