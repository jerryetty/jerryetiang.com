import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({ padding = 'md', className = '', children, ...props }) => {
  const padClass =
    padding === 'none'
      ? ''
      : padding === 'sm'
        ? 'p-4'
        : padding === 'lg'
          ? 'p-8'
          : 'p-6';

  return (
    <div
      className={`rounded-lg border border-slate-200 bg-white ${padClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
