import React from 'react';
import { motion } from 'framer-motion';
import ConnectWalletModal from '../components/ConnectWalletModal/ConnectWalletModal';
import { staggerContainer, staggerItem } from '../animations/variants';

interface WalletConnectPageProps {
  onConnected?: () => void;
  onSkip?: () => void;
}

const WalletConnectPage: React.FC<WalletConnectPageProps> = ({
  onConnected,
  onSkip,
}) => {
  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center p-4">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="w-full max-w-2xl"
      >
        <motion.div variants={staggerItem} className="mb-8 text-center">
          <span className="inline-block text-micro uppercase tracking-label font-medium text-yellow-primary bg-yellow-bg px-4 py-2 rounded-full border border-yellow-primary/30">
            Step 1 of 4
          </span>
        </motion.div>

        <ConnectWalletModal
          isOpen
          onClose={onSkip ?? (() => undefined)}
          onConnected={onConnected}
        />
      </motion.div>
    </div>
  );
};

export default WalletConnectPage;
