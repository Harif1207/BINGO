import React from 'react';
import { View, ViewProps, StyleSheet, Platform } from 'react-native';

interface GlassCardProps extends ViewProps {
  /** Extra NativeWind classes */
  className?: string;
  /** Padding intensity */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Stronger mint border for emphasis */
  highlighted?: boolean;
}

const paddingMap = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

/**
 * Eco-Professional glass container.
 * Dark forest surface + mint border. True backdrop blur is limited on RN;
 * we use translucent fills that match the design system.
 */
export function GlassCard({
  children,
  className = '',
  padding = 'md',
  highlighted = false,
  style,
  ...props
}: GlassCardProps) {
  return (
    <View
      className={`rounded-2xl border overflow-hidden ${paddingMap[padding]} ${className}`}
      style={[
        styles.base,
        highlighted ? styles.highlighted : styles.defaultBorder,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: 'rgba(14, 61, 39, 0.72)',
    ...Platform.select({
      ios: {
        // Soft glass depth on iOS
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
      },
      android: {
        elevation: 4,
      },
      default: {},
    }),
  },
  defaultBorder: {
    borderColor: 'rgba(24, 82, 53, 0.9)',
  },
  highlighted: {
    borderColor: 'rgba(16, 185, 129, 0.55)',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
});

export default GlassCard;
