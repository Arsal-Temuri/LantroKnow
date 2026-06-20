import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md';
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className = '', variant = 'default', size = 'sm', children, ...props }, ref) => {
    const variantStyles = {
      default: 'bg-gray-200 text-gray-900',
      primary: 'bg-blue-100 text-blue-900',
      success: 'bg-green-100 text-green-900',
      warning: 'bg-yellow-100 text-yellow-900',
      danger: 'bg-red-100 text-red-900',
    };

    const sizeStyles = {
      sm: 'px-2 py-1 text-xs font-medium rounded',
      md: 'px-3 py-1.5 text-sm font-medium rounded',
    };

    return (
      <span ref={ref} className={`${variantStyles[variant]} ${sizeStyles[size]} inline-block ${className}`} {...props}>
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';
