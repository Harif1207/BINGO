import React from 'react';
import { View, Text, ViewProps } from 'react-native';

export type StatusBadgeVariant =
  | 'critical'
  | 'pending'
  | 'success'
  | 'warning'
  | 'info'
  | 'neutral'
  | 'in-progress'
  | 'new'
  | 'completed'
  | 'cancelled'
  | 'full'
  | 'active';

interface StatusBadgeProps extends ViewProps {
  label: string;
  variant?: StatusBadgeVariant;
  size?: 'sm' | 'md';
  className?: string;
}

const VARIANT_STYLES: Record<
  StatusBadgeVariant,
  { container: string; text: string }
> = {
  critical: {
    container: 'bg-red-500/20 border-red-500/40',
    text: 'text-red-400',
  },
  full: {
    container: 'bg-red-500/20 border-red-500/40',
    text: 'text-red-400',
  },
  pending: {
    container: 'bg-amber-500/20 border-amber-500/40',
    text: 'text-amber-300',
  },
  warning: {
    container: 'bg-amber-500/20 border-amber-500/40',
    text: 'text-amber-300',
  },
  new: {
    container: 'bg-sky-500/20 border-sky-500/40',
    text: 'text-sky-300',
  },
  info: {
    container: 'bg-sky-500/20 border-sky-500/40',
    text: 'text-sky-300',
  },
  'in-progress': {
    container: 'bg-mint-subtle border-mint/40',
    text: 'text-mint-bright',
  },
  active: {
    container: 'bg-mint-subtle border-mint/40',
    text: 'text-mint-bright',
  },
  success: {
    container: 'bg-mint-subtle border-mint/40',
    text: 'text-mint',
  },
  completed: {
    container: 'bg-mint-subtle border-mint/40',
    text: 'text-mint',
  },
  cancelled: {
    container: 'bg-white/5 border-white/15',
    text: 'text-secondary-400',
  },
  neutral: {
    container: 'bg-white/5 border-white/15',
    text: 'text-secondary-300',
  },
};

/**
 * Map common domain statuses to badge variants.
 */
export function statusToVariant(status: string): StatusBadgeVariant {
  const key = status.toLowerCase().replace(/\s+/g, '-');
  const known: StatusBadgeVariant[] = [
    'critical',
    'pending',
    'success',
    'warning',
    'info',
    'neutral',
    'in-progress',
    'new',
    'completed',
    'cancelled',
    'full',
    'active',
  ];
  return (known.includes(key as StatusBadgeVariant)
    ? key
    : 'neutral') as StatusBadgeVariant;
}

export function StatusBadge({
  label,
  variant = 'neutral',
  size = 'sm',
  className = '',
  ...props
}: StatusBadgeProps) {
  const styles = VARIANT_STYLES[variant] ?? VARIANT_STYLES.neutral;
  const sizeClass = size === 'md' ? 'px-3 py-1.5' : 'px-2.5 py-1';
  const textSize = size === 'md' ? 'text-xs' : 'text-[10px]';

  return (
    <View
      className={`self-start rounded-full border ${sizeClass} ${styles.container} ${className}`}
      {...props}
    >
      <Text
        className={`${textSize} font-semibold uppercase tracking-wider ${styles.text}`}
      >
        {label}
      </Text>
    </View>
  );
}

export default StatusBadge;
