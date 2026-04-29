import React from 'react';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'primary';

const variants: Record<BadgeVariant, string> = {
  success: 'bg-green-100 text-green-800',
  warning: 'bg-yellow-100 text-yellow-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-blue-100 text-blue-800',
  neutral: 'bg-gray-100 text-gray-700',
  primary: 'bg-primary-100 text-primary-800',
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'neutral', children, className = '' }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${variants[variant]} ${className}`}>
    {children}
  </span>
);

export const statusBadge = (status: string): BadgeVariant => {
  const map: Record<string, BadgeVariant> = {
    active: 'success', inactive: 'neutral', open: 'success', closed: 'neutral',
    completed: 'success', voided: 'danger', refunded: 'warning',
    draft: 'neutral', confirmed: 'info', paid: 'success',
    partially_paid: 'warning', partial: 'warning', fulfilled: 'primary', cancelled: 'danger',
    pending: 'warning', approved: 'success', rejected: 'danger',
    low: 'warning', out: 'danger', normal: 'success',
    unpaid: 'danger', expired: 'neutral', overdue: 'danger',
    restocked: 'success', partially_received: 'warning', received: 'success',
  };
  return map[status] ?? 'neutral';
};
