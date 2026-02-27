import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Card from '../components/Card/Card';
import Button from '../components/Button/Button';
import Input from '../components/Input/Input';
import { staggerContainer, staggerItem } from '../animations/variants';

type ProofType = 'age' | 'citizenship' | 'gender' | 'custom';

interface ProofConfig {
  type: ProofType;
  minAge?: number;
  verifierAddress?: string;
  customAttribute?: string;
}

interface ProofGenerationPageProps {
  onGenerateProof: (config: ProofConfig) => void;
  onBack?: () => void;
}

const ProofGenerationPage: React.FC<ProofGenerationPageProps> = ({
  onGenerateProof,
  onBack,
}) => {
  const [selectedType, setSelectedType] = useState<ProofType>('age');
  const [minAge, setMinAge] = useState<string>('18');
  const [verifierAddress, setVerifierAddress] = useState<string>('');

  const proofTypes = [
    {
      id: 'age' as ProofType,
      title: 'Age Verification',
      description: 'Prove you are above a certain age',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      popular: true,
    },
    {
      id: 'citizenship' as ProofType,
      title: 'Citizenship Verification',
      description: 'Prove you are an Indian citizen',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
        </svg>
      ),
      popular: false,
    },
    {
      id: 'gender' as ProofType,
      title: 'Gender Verification',
      description: 'Prove your gender without revealing identity',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      popular: false,
    },
    {
      id: 'custom' as ProofType,
      title: 'Custom Attribute',
      description: 'Create a proof for a custom attribute',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      ),
      popular: false,
    },
  ];

  const handleGenerate = () => {
    const config: ProofConfig = {
      type: selectedType,
      verifierAddress,
    };

    if (selectedType === 'age') {
      config.minAge = parseInt(minAge);
    }

    onGenerateProof(config);
  };

  return (
    <div className="min-h-screen bg-background-primary p-4 py-12">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto"
      >
        {/* Progress Indicator */}
        <motion.div variants={staggerItem} className="mb-8 text-center">
          <span className="inline-block text-micro uppercase tracking-label font-medium text-yellow-primary bg-yellow-bg px-4 py-2 rounded-full border border-yellow-primary/30">
            Step 4 of 4
          </span>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left Column - Verification Type Selection */}
          <div className="lg:col-span-3">
            <motion.div variants={staggerItem}>
              <h1 className="text-h3 font-bold text-text-primary mb-3">
                Select Verification Type
              </h1>
              <p className="text-body text-text-secondary mb-8">
                Choose what you want to prove without revealing your personal data
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {proofTypes.map((type) => (
                  <motion.button
                    key={type.id}
                    variants={staggerItem}
                    onClick={() => setSelectedType(type.id)}
                    className={`
                      relative p-6 rounded-lg border-2 text-left transition-all duration-200
                      ${
                        selectedType === type.id
                          ? 'border-blue-primary bg-info-bg'
                          : 'border-border-primary bg-background-card hover:border-blue-primary/50'
                      }
                      focus:outline-none focus:ring-2 focus:ring-blue-primary focus:ring-offset-2 focus:ring-offset-background-primary
                    `}
                  >
                    {type.popular && (
                      <span className="absolute top-4 right-4 px-2 py-1 text-micro font-medium bg-yellow-bg text-yellow-primary rounded-full border border-yellow-primary/30">
                        Popular
                      </span>
                    )}
                    
                    <div className={`mb-4 ${selectedType === type.id ? 'text-blue-primary' : 'text-text-muted'}`}>
                      {type.icon}
                    </div>
                    
                    <h3 className="text-h6 font-bold text-text-primary mb-2">
                      {type.title}
                    </h3>
                    <p className="text-small text-text-secondary">
                      {type.description}
                    </p>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column - Proof Configuration */}
          <div className="lg:col-span-2">
            <Card className="sticky top-24">
              <h2 className="text-h5 font-bold text-text-primary mb-6">
                Configure Your Proof
              </h2>

              <div className="space-y-6">
                {/* Age Input (shown only for age verification) */}
                {selectedType === 'age' && (
                  <Input
                    label="Minimum Age to Prove"
                    type="number"
                    value={minAge}
                    onChange={(e) => setMinAge(e.target.value)}
                    placeholder="18"
                    helperText="You will prove that your age is greater than or equal to this value"
                    fullWidth
                  />
                )}

                {/* Verifier Address */}
                <Input
                  label="Verifier Address (Optional)"
                  type="text"
                  value={verifierAddress}
                  onChange={(e) => setVerifierAddress(e.target.value)}
                  placeholder="0x..."
                  helperText="Address of the entity that will verify your proof"
                  fullWidth
                />

                {/* Privacy Reminder */}
                <div className="p-4 rounded-lg bg-warning-bg border border-yellow-primary/30">
                  <div className="flex items-start space-x-3">
                    <svg className="w-5 h-5 text-yellow-primary flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <div className="text-small">
                      <p className="font-bold text-yellow-primary mb-1">Privacy Reminder</p>
                      <p className="text-text-primary">
                        Only the fact that you meet the criteria will be revealed. 
                        All other personal information remains private.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Proof Summary */}
                <div className="p-4 rounded-lg bg-background-input border border-border-primary">
                  <h3 className="text-small font-bold text-text-primary mb-3">
                    Proof Summary
                  </h3>
                  
                  <div className="space-y-2 text-small">
                    <div>
                      <span className="text-text-secondary">What will be revealed:</span>
                      <p className="text-text-primary font-medium mt-1">
                        {selectedType === 'age' && `Your age is ≥ ${minAge} years`}
                        {selectedType === 'citizenship' && 'You are an Indian citizen'}
                        {selectedType === 'gender' && 'Your gender'}
                        {selectedType === 'custom' && 'Custom attribute value'}
                      </p>
                    </div>
                    
                    <div className="pt-2 border-t border-border-primary">
                      <span className="text-text-secondary">What stays private:</span>
                      <p className="text-text-primary mt-1">
                        Your name, exact date of birth, address, Aadhaar number, 
                        and all other personal information
                      </p>
                    </div>
                  </div>
                </div>

                {/* Processing Time Estimate */}
                <div className="flex items-center justify-between text-small text-text-secondary">
                  <span>Estimated processing time:</span>
                  <span className="font-medium">~15-30 seconds</span>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3 pt-2">
                  <Button
                    variant="primary"
                    size="large"
                    fullWidth
                    onClick={handleGenerate}
                  >
                    Generate Proof
                  </Button>
                  
                  {onBack && (
                    <Button
                      variant="ghost"
                      size="large"
                      fullWidth
                      onClick={onBack}
                    >
                      Back
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ProofGenerationPage;
