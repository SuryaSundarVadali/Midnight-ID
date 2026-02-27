import React, { useEffect, useRef, useState } from 'react';
import {
  Navigation,
  HeroSection,
  WalletConnectPage,
  AadhaarUploadPage,
  ProofGenerationPage,
  VerificationSuccessPage,
  DashboardPage,
  ToastProvider,
  useSuccessToast,
} from './ui';
import { useWallet } from './wallet';
import { useAuth } from './contexts/auth-context';
import DashboardFlow from './components/DashboardFlow';
import SignatureRequestModal from './ui/components/SignatureRequestModal';
import PasskeyBindingModal from './ui/components/PasskeyBindingModal';

type AppStep = 
  | 'landing'
  | 'wallet-connect'
  | 'aadhaar-upload'
  | 'proof-generation'
  | 'verification-success'
  | 'dashboard'
  | 'dashboard-flow';

function AppContent() {
  const [currentStep, setCurrentStep] = useState<AppStep>('landing');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [showPasskeyModal, setShowPasskeyModal] = useState(false);
  const hasShownWalletToast = useRef(false);
  
  const successToast = useSuccessToast();
  const { isConnected, address, walletType } = useWallet();
  const auth = useAuth();

  // Mock verification result
  const mockVerificationResult = {
    type: 'age',
    verifierAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
    timestamp: new Date().toISOString(),
    transactionId: '0x8f7c3b9e2a1d4f6c8b5e9a3d7f1c5b8e4a6d2f9c7b3e5a8d1f4c6b9e2a7d5f3c',
    blockExplorerUrl: 'https://explorer.midnight.network/tx/...',
  };

  // Mock dashboard data
  const mockDashboardStats = {
    proofsGenerated: 12,
    lastVerification: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    successRate: 95,
  };

  const mockHistory = [
    {
      id: '1',
      type: 'age',
      status: 'success' as const,
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      verifierAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
      transactionId: '0x8f7c3b9e2a1d...',
    },
    {
      id: '2',
      type: 'citizenship',
      status: 'success' as const,
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      verifierAddress: '0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7',
      transactionId: '0x3a5b8c2e9d1f...',
    },
    {
      id: '3',
      type: 'gender',
      status: 'pending' as const,
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      transactionId: '0x7d2f4b9a6c3e...',
    },
  ];

  const handleConnectWallet = () => {
    if (!isConnected) {
      setCurrentStep('wallet-connect');
    }
  };

  const handleFileValidated = (file: File) => {
    setUploadedFile(file);
    successToast('File Validated', 'Your Aadhaar XML has been validated successfully');
    
    setTimeout(() => {
      setCurrentStep('proof-generation');
    }, 1000);
  };

  const handleGenerateProof = (config: any) => {
    successToast('Generating Proof', 'Your zero-knowledge proof is being generated...');
    
    // Simulate proof generation
    setTimeout(() => {
      setCurrentStep('verification-success');
    }, 3000);
  };

  const handleGetStarted = () => {
    if (isConnected) {
      setCurrentStep('dashboard');
    } else {
      setCurrentStep('wallet-connect');
    }
  };

  useEffect(() => {
    if (isConnected && !hasShownWalletToast.current) {
      const walletLabel = walletType === 'lace' ? 'Lace' : 'MPC Wallet';
      successToast('Wallet Connected', `Successfully connected ${walletLabel}`);
      hasShownWalletToast.current = true;
    }

    if (!isConnected) {
      hasShownWalletToast.current = false;
    }
  }, [isConnected, successToast, walletType]);

  // Auto-navigate based on auth state
  useEffect(() => {
    if (auth.authState === 'passkey_bound' || auth.authState === 'authenticated') {
      if (currentStep === 'wallet-connect') {
        setCurrentStep('dashboard-flow');
      }
    }
  }, [auth.authState, currentStep]);

  // Show signature modal when wallet is connected but not signed
  useEffect(() => {
    if (auth.authState === 'wallet_connected' && isConnected) {
      setShowSignatureModal(true);
    } else if (auth.authState === 'signature_verified') {
      setShowSignatureModal(false);
      // Show passkey binding modal after signature
      if (!auth.hasPasskey && auth.isPasskeyEnabled) {
        setTimeout(() => setShowPasskeyModal(true), 500);
      }
    } else {
      setShowSignatureModal(false);
    }
  }, [auth.authState, isConnected, auth.hasPasskey, auth.isPasskeyEnabled]);

  // Handle passkey modal close
  useEffect(() => {
    if (auth.authState === 'passkey_bound') {
      setShowPasskeyModal(false);
      successToast('Passkey Set Up', 'You can now sign in quickly with your passkey!');
    }
  }, [auth.authState, successToast]);

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'landing':
        return (
          <>
            <Navigation
              onConnectWallet={handleConnectWallet}
              walletConnected={isConnected}
              walletAddress={address}
            />
            <HeroSection
              onGetStarted={handleGetStarted}
              onLearnMore={() => console.log('Learn more clicked')}
            />
          </>
        );

      case 'wallet-connect':
        return (
          <WalletConnectPage
            onConnected={() => setCurrentStep('aadhaar-upload')}
            onSkip={() => setCurrentStep('landing')}
          />
        );

      case 'aadhaar-upload':
        return (
          <AadhaarUploadPage
            onFileValidated={handleFileValidated}
            onBack={() => setCurrentStep('wallet-connect')}
          />
        );

      case 'proof-generation':
        return (
          <ProofGenerationPage
            onGenerateProof={handleGenerateProof}
            onBack={() => setCurrentStep('aadhaar-upload')}
          />
        );

      case 'verification-success':
        return (
          <VerificationSuccessPage
            result={mockVerificationResult}
            onGenerateAnother={() => setCurrentStep('proof-generation')}
            onViewDashboard={() => setCurrentStep('dashboard')}
            onShare={() => successToast('Share Feature', 'Share functionality coming soon!')}
          />
        );

      case 'dashboard':
        return (
          <>
            <Navigation
              onConnectWallet={handleConnectWallet}
              walletConnected={isConnected}
              walletAddress={address}
            />
            <DashboardPage
              userDID="did:midnight:12345abcdef"
              stats={mockDashboardStats}
              history={mockHistory}
              onGenerateNewProof={() => setCurrentStep('proof-generation')}
              onViewDetails={(id) => console.log('View details for:', id)}
            />
          </>
        );

      case 'dashboard-flow':
        return (
          <>
            <Navigation
              onConnectWallet={handleConnectWallet}
              walletConnected={isConnected}
              walletAddress={address}
            />
            <DashboardFlow />
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background-primary">
      {renderCurrentStep()}
      
      {/* Authentication Modals */}
      <SignatureRequestModal
        isOpen={showSignatureModal}
        onClose={() => setShowSignatureModal(false)}
      />
      <PasskeyBindingModal
        isOpen={showPasskeyModal}
        onClose={() => setShowPasskeyModal(false)}
        onSkip={() => {
          setShowPasskeyModal(false);
          // Still allow user to proceed without passkey
          if (currentStep === 'wallet-connect') {
            setCurrentStep('dashboard-flow');
          }
        }}
      />
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}

export default App;
