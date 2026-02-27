import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Card, { CardContent } from '../components/Card/Card';
import Button from '../components/Button/Button';
import Badge from '../components/Badge/Badge';
import { scaleInBounce, fadeInUp, staggerContainer, staggerItem } from '../animations/variants';

interface VerificationResult {
  type: string;
  verifierAddress?: string;
  timestamp: string;
  transactionId: string;
  blockExplorerUrl?: string;
}

interface VerificationSuccessPageProps {
  result: VerificationResult;
  onGenerateAnother?: () => void;
  onViewDashboard?: () => void;
  onShare?: () => void;
}

const VerificationSuccessPage: React.FC<VerificationSuccessPageProps> = ({
  result,
  onGenerateAnother,
  onViewDashboard,
  onShare,
}) => {
  const [showConfetti, setShowConfetti] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Hide confetti after 3 seconds
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleCopyTxId = () => {
    navigator.clipboard.writeText(result.transactionId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (isoDate: string) => {
    return new Date(isoDate).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background effect */}
      {showConfetti && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0"
        >
          {/* Green glow effects */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-success/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-success/20 rounded-full blur-3xl animate-pulse-slow" />
        </motion.div>
      )}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="relative z-10 w-full max-w-3xl"
      >
        {/* Success Icon */}
        <motion.div
          variants={scaleInBounce}
          className="flex justify-center mb-8"
        >
          <div className="relative">
            {/* Pulsing ring */}
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 0, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute inset-0 rounded-full bg-success"
            />
            
            {/* Icon container */}
            <div className="relative w-24 h-24 rounded-full bg-success/20 border-4 border-success flex items-center justify-center shadow-glow-green">
              <svg
                className="w-12 h-12 text-success"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <motion.path
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>
        </motion.div>

        {/* Main Card */}
        <Card className="mb-8">
          <motion.div variants={staggerItem} className="text-center mb-8">
            <h1 className="text-h2 font-extrabold text-text-primary mb-3">
              Verification Complete! 🎉
            </h1>
            <p className="text-body text-text-secondary">
              Your zero-knowledge proof has been successfully verified on Midnight Network
            </p>
          </motion.div>

          {/* Result Details */}
          <motion.div
            variants={fadeInUp}
            className="p-6 rounded-lg bg-success-bg border border-success mb-6"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-small text-text-secondary mb-1">Verification Type</p>
                  <p className="text-body font-bold text-text-primary capitalize">
                    {result.type} Verification
                  </p>
                </div>
                <Badge variant="success" size="medium">
                  Verified
                </Badge>
              </div>

              {result.verifierAddress && (
                <div>
                  <p className="text-small text-text-secondary mb-1">Verified For</p>
                  <p className="text-body font-mono text-text-primary break-all">
                    {result.verifierAddress}
                  </p>
                </div>
              )}

              <div>
                <p className="text-small text-text-secondary mb-1">Timestamp</p>
                <p className="text-body text-text-primary">
                  {formatDate(result.timestamp)}
                </p>
              </div>

              <div>
                <p className="text-small text-text-secondary mb-2">Transaction ID</p>
                <div className="flex items-center space-x-2">
                  <code className="flex-1 text-small font-mono text-text-primary bg-background-input px-3 py-2 rounded border border-border-primary break-all">
                    {result.transactionId}
                  </code>
                  <button
                    onClick={handleCopyTxId}
                    className="p-2 hover:bg-background-input rounded transition-colors duration-200"
                    title="Copy transaction ID"
                  >
                    {copied ? (
                      <svg className="w-5 h-5 text-success" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Expandable Proof Details */}
          <motion.details variants={staggerItem} className="mb-6">
            <summary className="cursor-pointer text-body font-medium text-text-primary hover:text-blue-primary transition-colors duration-200 list-none flex items-center justify-between p-4 rounded-lg bg-background-input border border-border-primary">
              <span>View Proof Details</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            
            <div className="mt-4 p-4 rounded-lg bg-background-input border border-border-primary space-y-3">
              <div>
                <p className="text-small font-medium text-text-secondary mb-1">Public Inputs</p>
                <code className="block text-micro font-mono text-text-primary bg-background-primary p-3 rounded overflow-x-auto">
                  {JSON.stringify({ type: result.type, timestamp: result.timestamp }, null, 2)}
                </code>
              </div>
              
              {result.blockExplorerUrl && (
                <a
                  href={result.blockExplorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-small text-blue-primary hover:text-blue-light transition-colors duration-200"
                >
                  View on Block Explorer
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              )}
            </div>
          </motion.details>

          {/* Action Buttons */}
          <motion.div variants={staggerItem} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {onGenerateAnother && (
              <Button
                variant="primary"
                size="large"
                fullWidth
                onClick={onGenerateAnother}
              >
                Generate Another Proof
              </Button>
            )}
            
            {onViewDashboard && (
              <Button
                variant="secondary"
                size="large"
                fullWidth
                onClick={onViewDashboard}
              >
                View Dashboard
              </Button>
            )}
            
            {onShare && (
              <Button
                variant="ghost"
                size="large"
                fullWidth
                onClick={onShare}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                }
              >
                Share
              </Button>
            )}
          </motion.div>
        </Card>

        {/* Privacy Note */}
        <motion.div
          variants={fadeInUp}
          className="text-center text-small text-text-muted"
        >
          <p>
            Your personal data remains private. Only the verification result was shared.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default VerificationSuccessPage;
