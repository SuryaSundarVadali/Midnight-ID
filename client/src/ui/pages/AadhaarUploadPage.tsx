import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../components/Card/Card';
import Button from '../components/Button/Button';
import FileUpload from '../components/FileUpload/FileUpload';
import { staggerContainer, staggerItem } from '../animations/variants';

interface ValidationStep {
  label: string;
  status: 'pending' | 'loading' | 'success' | 'error';
  message?: string;
}

interface AadhaarUploadPageProps {
  onFileValidated: (file: File) => void;
  onBack?: () => void;
}

const AadhaarUploadPage: React.FC<AadhaarUploadPageProps> = ({
  onFileValidated,
  onBack,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validating, setValidating] = useState(false);
  const [validationSteps, setValidationSteps] = useState<ValidationStep[]>([
    { label: 'File format valid', status: 'pending' },
    { label: 'UIDAI signature verified', status: 'pending' },
    { label: 'Data extracted successfully', status: 'pending' },
  ]);

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file);
    setValidating(true);

    // Simulate validation steps
    const steps = [...validationSteps];
    
    for (let i = 0; i < steps.length; i++) {
      steps[i].status = 'loading';
      setValidationSteps([...steps]);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      steps[i].status = 'success';
      setValidationSteps([...steps]);
    }

    setValidating(false);
  };

  const handleContinue = () => {
    if (selectedFile) {
      onFileValidated(selectedFile);
    }
  };

  const allStepsComplete = validationSteps.every(step => step.status === 'success');

  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center p-4">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="w-full max-w-3xl"
      >
        {/* Progress Indicator */}
        <motion.div variants={staggerItem} className="mb-8 text-center">
          <span className="inline-block text-micro uppercase tracking-label font-medium text-yellow-primary bg-yellow-bg px-4 py-2 rounded-full border border-yellow-primary/30">
            Step 3 of 4
          </span>
        </motion.div>

        {/* Main Card */}
        <Card>
          <motion.div variants={staggerItem}>
            <h1 className="text-h3 font-bold text-text-primary mb-3">
              Upload Your Aadhaar XML
            </h1>
            <p className="text-body text-text-secondary mb-8">
              Upload your digitally signed Aadhaar XML file. All processing happens
              locally in your browser—your data never leaves your device.
            </p>

            {/* Privacy Notice */}
            <motion.div
              variants={staggerItem}
              className="p-4 rounded-lg bg-warning-bg border border-yellow-primary mb-8"
            >
              <div className="flex items-start space-x-3">
                <svg className="w-6 h-6 text-yellow-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="text-body font-bold text-yellow-primary mb-1">
                    Privacy First
                  </p>
                  <p className="text-small text-text-primary">
                    Your Aadhaar data is processed entirely in your browser using WebAssembly.
                    No data is uploaded to any server. The file is temporarily cached
                    in encrypted browser storage for 7 days.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* File Upload */}
            <motion.div variants={staggerItem} className="mb-8">
              <FileUpload
                onFileSelect={handleFileSelect}
                accept=".xml"
                maxSize={5 * 1024 * 1024}
                label="Aadhaar XML File"
                helperText="Download your signed XML from UIDAI portal"
              />
            </motion.div>

            {/* Validation Steps */}
            <AnimatePresence>
              {selectedFile && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-8"
                >
                  <h3 className="text-h6 font-bold text-text-primary mb-4">
                    Validation Status
                  </h3>
                  
                  <div className="space-y-3">
                    {validationSteps.map((step, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center space-x-3 p-3 rounded-lg bg-background-input border border-border-primary"
                      >
                        {step.status === 'pending' && (
                          <div className="w-5 h-5 rounded-full border-2 border-border-primary" />
                        )}
                        {step.status === 'loading' && (
                          <svg className="w-5 h-5 text-blue-primary animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                        )}
                        {step.status === 'success' && (
                          <svg className="w-5 h-5 text-success" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        )}
                        {step.status === 'error' && (
                          <svg className="w-5 h-5 text-error" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                        )}
                        <span className={`text-body ${
                          step.status === 'success' ? 'text-success' :
                          step.status === 'error' ? 'text-error' :
                          'text-text-secondary'
                        }`}>
                          {step.label}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Buttons */}
            <motion.div variants={staggerItem} className="flex gap-4">
              {onBack && (
                <Button
                  variant="ghost"
                  size="large"
                  onClick={onBack}
                  className="flex-1"
                >
                  Back
                </Button>
              )}
              <Button
                variant="primary"
                size="large"
                onClick={handleContinue}
                disabled={!allStepsComplete || validating}
                loading={validating}
                className="flex-1"
              >
                Continue
              </Button>
            </motion.div>
          </motion.div>
        </Card>

        {/* Progress Dots */}
        <motion.div
          variants={staggerItem}
          className="flex justify-center space-x-2 mt-8"
        >
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-all duration-200 ${
                i === 2 ? 'bg-blue-primary w-8' : i < 2 ? 'bg-success' : 'bg-border-primary'
              }`}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default AadhaarUploadPage;
