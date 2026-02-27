import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      icon,
      iconPosition = 'left',
      fullWidth = false,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const hasError = !!error;
    
    const inputClasses = `
      w-full h-12 px-4 py-3
      bg-background-input
      border rounded-md
      text-text-primary text-body
      placeholder:text-text-placeholder
      transition-all duration-200
      focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background-primary
      disabled:opacity-50 disabled:cursor-not-allowed
      ${hasError 
        ? 'border-error focus:border-error focus:ring-error' 
        : 'border-border-primary focus:border-blue-primary focus:ring-blue-primary hover:border-border-hover'
      }
      ${icon && iconPosition === 'left' ? 'pl-12' : ''}
      ${icon && iconPosition === 'right' ? 'pr-12' : ''}
      ${className}
    `;

    return (
      <div className={fullWidth ? 'w-full' : ''}>
        {label && (
          <label className="block text-small font-medium text-text-secondary mb-2">
            {label}
          </label>
        )}
        
        <div className="relative">
          {icon && (
            <div className={`absolute top-1/2 -translate-y-1/2 ${iconPosition === 'left' ? 'left-4' : 'right-4'} text-text-muted`}>
              {icon}
            </div>
          )}
          
          <motion.input
            ref={ref}
            whileFocus={{ scale: 1.01 }}
            transition={{ duration: 0.15 }}
            className={inputClasses}
            disabled={disabled}
            {...props}
          />
        </div>
        
        {(error || helperText) && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 flex items-start"
          >
            {error && (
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
            )}
            {!error && helperText && (
              <span className="text-small text-text-muted">{helperText}</span>
            )}
          </motion.div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
