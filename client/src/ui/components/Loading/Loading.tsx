import React from 'react';
import { motion } from 'framer-motion';
import { spinnerVariants } from '../../animations/variants';

export type SpinnerSize = 'small' | 'medium' | 'large';

export interface SpinnerProps {
  size?: SpinnerSize;
  color?: 'blue' | 'white' | 'yellow' | 'green';
  className?: string;
}

const Spinner: React.FC<SpinnerProps> = ({
  size = 'medium',
  color = 'blue',
  className = '',
}) => {
  const sizeStyles = {
    small: 'w-4 h-4 border-2',
    medium: 'w-8 h-8 border-3',
    large: 'w-12 h-12 border-4',
  };

  const colorStyles = {
    blue: 'border-border-primary border-t-blue-primary',
    white: 'border-border-primary border-t-text-primary',
    yellow: 'border-border-primary border-t-yellow-primary',
    green: 'border-border-primary border-t-success',
  };

  return (
    <motion.div
      variants={spinnerVariants}
      animate="animate"
      className={`
        rounded-full
        ${sizeStyles[size]}
        ${colorStyles[color]}
        ${className}
      `}
    />
  );
};

// Loading Overlay Component
export interface LoadingOverlayProps {
  message?: string;
  submessage?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  message = 'Loading...',
  submessage,
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <Spinner size="large" />
      <div className="text-center">
        <p className="text-body font-medium text-text-primary">{message}</p>
        {submessage && (
          <p className="text-small text-text-secondary mt-2">{submessage}</p>
        )}
      </div>
    </div>
  );
};

// Skeleton Loader Component
export interface SkeletonProps {
  width?: string;
  height?: string;
  circle?: boolean;
  count?: number;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '20px',
  circle = false,
  count = 1,
  className = '',
}) => {
  const skeletonElement = (
    <motion.div
      animate={{
        backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: 'linear',
      }}
      style={{
        width,
        height,
        backgroundImage: 'linear-gradient(90deg, #1A1A1A 0%, #2A2A2A 50%, #1A1A1A 100%)',
        backgroundSize: '200% 100%',
      }}
      className={`
        ${circle ? 'rounded-full' : 'rounded'}
        ${className}
      `}
    />
  );

  if (count === 1) {
    return skeletonElement;
  }

  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, index) => (
        <React.Fragment key={index}>
          {skeletonElement}
        </React.Fragment>
      ))}
    </div>
  );
};

// Skeleton Card
export const SkeletonCard: React.FC = () => {
  return (
    <div className="p-6 bg-background-card border border-border-primary rounded-lg">
      <div className="flex items-start space-x-4">
        <Skeleton width="48px" height="48px" circle />
        <div className="flex-1 space-y-3">
          <Skeleton height="24px" width="60%" />
          <Skeleton height="16px" width="100%" />
          <Skeleton height="16px" width="80%" />
        </div>
      </div>
    </div>
  );
};

// Skeleton Table
export const SkeletonTable: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center space-x-4 p-4 bg-background-card border border-border-primary rounded-lg">
          <Skeleton width="40px" height="40px" circle />
          <div className="flex-1 space-y-2">
            <Skeleton height="16px" width="30%" />
            <Skeleton height="14px" width="50%" />
          </div>
          <Skeleton width="80px" height="32px" />
        </div>
      ))}
    </div>
  );
};

// Progress Spinner with Percentage
export interface ProgressSpinnerProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  children?: React.ReactNode;
}

export const ProgressSpinner: React.FC<ProgressSpinnerProps> = ({
  progress,
  size = 120,
  strokeWidth = 8,
  color = '#0066FF',
  children,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#2A2A2A"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
};

export default Spinner;
