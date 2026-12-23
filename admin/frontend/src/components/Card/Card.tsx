import React from 'react';
import styles from './Card.module.css';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
  bordered?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hoverEffect = true,
  bordered = true,
  ...props
}) => {
  const moduleClasses = [
    styles.card,
    bordered ? styles.bordered : '',
    hoverEffect ? styles.hoverEffect : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={`${moduleClasses} bg-white dark:bg-[#16060D] ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
};
