import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'neutral' | 'white' | 'dark' | 'accent';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  className = '',
}) => {
  const styles = {
    neutral: 'bg-page text-muted border border-line',
    white: 'bg-surface text-muted border border-line shadow-xs',
    dark: 'bg-[#181825] text-white border border-[#181825]',
    accent: 'bg-page text-ink border border-line',
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 text-xs font-sans font-medium rounded-full ${styles[variant]} ${className}`}
      style={{ borderRadius: '100px' }}
    >
      {children}
    </span>
  );
};
