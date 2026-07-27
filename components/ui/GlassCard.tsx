import React from 'react';
import { View, ViewProps, StyleSheet, Platform } from 'react-native';

interface GlassCardProps extends ViewProps {
  /** Extra NativeWind classes */
  className?: string;
  /** Padding intensity — maps to design stack spacing */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /**
   * `glass` — light frosted panel (HTML .glass-card)
   * `forest` — dark primary-container panel (prestige / dark glass)
   * `obsidian` — #111111 CTA / metric shell
   */
  variant?: 'glass' | 'forest' | 'obsidian';
  /** Stronger mint neon border + glow (HTML .neon-glow / .mint-glow) */
  highlighted?: boolean;
}

const paddingMap = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
};

/**
 * Eco-Professional glass container — translated from desainuiuxapp.md
 *
 * HTML reference:
 *   .glass-card { background: rgba(255,255,255,0.7); border: 1px solid rgba(17,17,17,0.1); backdrop-filter: blur(12px); }
 *   .neon-glow  { filter: drop-shadow(0 0 8px rgba(46, 204, 113, 0.4)); }
 *   primary-container panels use #0a3622 with white/10 borders
 *
 * RN cannot do true backdrop-filter without native blur views —
 * we simulate with translucent fills + borders + mint shadow glow.
 */
export function GlassCard({
  children,
  className = '',
  padding = 'md',
  variant = 'forest',
  highlighted = false,
  style,
  ...props
}: GlassCardProps) {
  return (
    <View
      className={`rounded-xl overflow-hidden ${paddingMap[padding]} ${className}`}
      style={[
        styles.base,
        variant === 'glass' && styles.glass,
        variant === 'forest' && styles.forest,
        variant === 'obsidian' && styles.obsidian,
        highlighted && styles.mintGlow,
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
    borderWidth: 1,
  },
  /** Light frosted — HTML .glass-card */
  glass: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderColor: 'rgba(17, 17, 17, 0.1)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
      },
      android: { elevation: 2 },
      default: {},
    }),
  },
  /** Dark forest panel — primary-container #0a3622 @ ~92% */
  forest: {
    backgroundColor: 'rgba(10, 54, 34, 0.92)',
    borderColor: 'rgba(117, 160, 133, 0.28)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.22,
        shadowRadius: 16,
      },
      android: { elevation: 4 },
      default: {},
    }),
  },
  /** Obsidian metric / CTA shell — #111111 */
  obsidian: {
    backgroundColor: '#111111',
    borderColor: 'rgba(255, 255, 255, 0.05)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 20,
      },
      android: { elevation: 6 },
      default: {},
    }),
  },
  /** Mint neon — HTML .neon-glow / .mint-glow */
  mintGlow: {
    borderColor: 'rgba(46, 204, 113, 0.55)',
    ...Platform.select({
      ios: {
        shadowColor: '#2ECC71',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.45,
        shadowRadius: 10,
      },
      android: { elevation: 10 },
      default: {},
    }),
  },
});

export default GlassCard;
