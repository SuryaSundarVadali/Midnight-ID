import React, { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp } from '../../animations/variants';

export interface FileUploadProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSize?: number; // in bytes
  label?: string;
  helperText?: string;
  error?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  accept = '.xml',
  maxSize = 10 * 1024 * 1024, // 10MB default
  label = 'Upload File',
  helperText,
  error,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        const file = files[0];
        if (file.size <= maxSize) {
          setUploadedFile(file);
          onFileSelect(file);
        }
      }
    },
    [maxSize, onFileSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        const file = files[0];
        if (file.size <= maxSize) {
          setUploadedFile(file);
          onFileSelect(file);
        }
      }
    },
    [maxSize, onFileSelect]
  );

  const handleRemoveFile = useCallback(() => {
    setUploadedFile(null);
  }, []);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-small font-medium text-text-secondary mb-2">
          {label}
        </label>
      )}

      <AnimatePresence mode="wait">
        {!uploadedFile ? (
          <motion.div
            key="upload-zone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              relative border-2 border-dashed rounded-lg
              transition-all duration-200
              ${
                isDragging
                  ? 'border-blue-primary bg-info-bg'
                  : error
                  ? 'border-error bg-error-bg'
                  : 'border-border-primary bg-background-input hover:border-blue-primary/50'
              }
            `}
          >
            <input
              type="file"
              accept={accept}
              onChange={handleFileInput}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              id="file-upload"
            />
            
            <div className="flex flex-col items-center justify-center py-12 px-6">
              <motion.div
                animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
                transition={{ duration: 0.2 }}
                className={`
                  mb-4 p-4 rounded-full
                  ${isDragging ? 'bg-blue-primary/20' : 'bg-background-card'}
                `}
              >
                <svg
                  className={`w-12 h-12 ${
                    isDragging ? 'text-blue-primary' : 'text-text-muted'
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </motion.div>
              
              <p className="text-body text-text-primary font-medium mb-2">
                {isDragging ? 'Drop your file here' : 'Drag & drop your file here'}
              </p>
              
              <p className="text-small text-text-secondary mb-4">or</p>
              
              <label
                htmlFor="file-upload"
                className="px-6 py-2 bg-blue-primary text-text-primary rounded-md font-medium cursor-pointer hover:bg-blue-hover transition-colors duration-200"
              >
                Browse Files
              </label>
              
              <p className="text-micro text-text-muted mt-4">
                Supports: {accept} • Max size: {formatFileSize(maxSize)}
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="file-info"
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            className="border-2 border-success rounded-lg bg-success-bg p-6"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4 flex-1">
                <div className="flex-shrink-0 p-3 bg-success/20 rounded-lg">
                  <svg
                    className="w-8 h-8 text-success"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-body font-medium text-text-primary truncate">
                    {uploadedFile.name}
                  </p>
                  <p className="text-small text-text-secondary mt-1">
                    {formatFileSize(uploadedFile.size)}
                  </p>
                </div>
              </div>
              
              <button
                onClick={handleRemoveFile}
                className="flex-shrink-0 ml-4 text-text-muted hover:text-error transition-colors duration-200 focus:outline-none"
                aria-label="Remove file"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {(error || helperText) && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 flex items-start"
        >
          {error ? (
            <>
              <svg
                className="w-4 h-4 text-error mr-1 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-small text-error">{error}</span>
            </>
          ) : (
            <span className="text-small text-text-muted">{helperText}</span>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default FileUpload;
