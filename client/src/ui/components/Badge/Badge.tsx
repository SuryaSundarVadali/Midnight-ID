import React from 'react';
import { motion } from 'framer-motion';

export type BadgeVariant = 'success' | 'pending' | 'failed' | 'processing' | 'info' | 'warning';
export type BadgeSize = 'small' | 'medium' | 'large';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  icon?: React.ReactNode;
  pulse?: boolean;
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({
  variant = 'info',
  size = 'medium',
  children,
  icon,
  pulse = false,
  className = '',
}) => {
  const variantStyles = {
    success: 'bg-success/20 text-success border-success/30',
    pending: 'bg-yellow-primary/20 text-yellow-primary border-yellow-primary/30',
    failed: 'bg-error/20 text-error border-error/30',
    processing: 'bg-blue-primary/20 text-blue-primary border-blue-primary/30',
    info: 'bg-blue-primary/20 text-blue-primary border-blue-primary/30',
    warning: 'bg-yellow-primary/20 text-yellow-primary border-yellow-primary/30',
  };

  const sizeStyles = {
    small: 'px-2 py-1 text-micro',
    medium: 'px-3 py-1.5 text-small',
    large: 'px-4 py-2 text-body',
  };

  const baseClasses = `
    inline-flex items-center justify-center
    rounded-full border
    font-medium uppercase tracking-wide
    ${variantStyles[variant]}
    ${sizeStyles[size]}
    ${pulse ? 'animate-pulse-slow' : ''}
    ${className}
  `;

  return (
    <motion.span
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
      className={baseClasses}
    >
      {icon && <span className="mr-1.5">{icon}</span>}
      {children}
    </motion.span>
  );
};

// Status Badge with Icon
export interface StatusBadgeProps {
  status: 'success' | 'pending' | 'failed' | 'processing';
  label?: string;
  size?: BadgeSize;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  size = 'medium',
}) => {
  const icons = {
    success: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
    ),
    pending: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
      </svg>
    ),
    failed: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
      </svg>
    ),
    processing: (
      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
    ),
  };

  const labels = {
    success: 'Success',
    pending: 'Pending',
    failed: 'Failed',
    processing: 'Processing',
  };

  return (
    <Badge
      variant={status}
      size={size}
      icon={icons[status]}
      pulse={status === 'processing'}
    >
      {label || labels[status]}
    </Badge>
  );
};

export default Badge;
