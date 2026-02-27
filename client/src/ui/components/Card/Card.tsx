import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cardVariants } from '../../animations/variants';

export type CardVariant = 'default' | 'info' | 'success' | 'warning' | 'error';

export interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  variant?: CardVariant;
  hoverable?: boolean;
  clickable?: boolean;
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({
  variant = 'default',
  hoverable = false,
  clickable = false,
  children,
  className = '',
  ...props
}) => {
  const variantStyles = {
    default: 'bg-background-card border-border-primary',
    info: 'bg-info-bg border-blue-primary',
    success: 'bg-success-bg border-success',
    warning: 'bg-warning-bg border-yellow-primary',
    error: 'bg-error-bg border-error',
  };

  const baseClasses = `
    rounded-lg border p-6
    shadow-card
    transition-all duration-200
    ${variantStyles[variant]}
    ${clickable ? 'cursor-pointer' : ''}
    ${className}
  `;

  if (hoverable || clickable) {
    return (
      <motion.div
        variants={cardVariants}
        initial="idle"
        whileHover="hover"
        className={baseClasses}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={baseClasses}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Card Header Component
export interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  subtitle,
  action,
  icon,
}) => {
  return (
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-start space-x-3">
        {icon && (
          <div className="flex-shrink-0 text-blue-primary mt-1">
            {icon}
          </div>
        )}
        <div>
          <h3 className="text-h5 font-bold text-text-primary">{title}</h3>
          {subtitle && (
            <p className="text-small text-text-secondary mt-1">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};

// Card Content Component
export interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export const CardContent: React.FC<CardContentProps> = ({
  children,
  className = '',
}) => {
  return (
    <div className={`text-text-secondary text-body ${className}`}>
      {children}
    </div>
  );
};

// Card Footer Component
export interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const CardFooter: React.FC<CardFooterProps> = ({
  children,
  className = '',
}) => {
  return (
    <div className={`mt-6 pt-4 border-t border-border-primary ${className}`}>
      {children}
    </div>
  );
};

export default Card;
