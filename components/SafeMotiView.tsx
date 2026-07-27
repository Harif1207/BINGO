import React from 'react';
import { View, ViewProps } from 'react-native';
import Constants from 'expo-constants';
import SimpleFallbackView from './SimpleFallbackView';

// Fallback component for when Moti is not available or causes crashes
export const SafeMotiView: React.FC<ViewProps & { 
  animate?: any; 
  transition?: any; 
  from?: any; 
  children?: React.ReactNode;
}> = ({ animate, transition, from, children, style, ...props }) => {
  const isExpoGo = Constants.appOwnership === 'expo';
  
  // Always use SimpleFallbackView in Expo Go to prevent any animation-related crashes
  if (isExpoGo) {
    return (
      <SimpleFallbackView style={style} {...props}>
        {children}
      </SimpleFallbackView>
    );
  }
  
  // Try to use MotiView on physical device/dev build, but fallback to simple view
  try {
    const { MotiView } = require('moti');
    return (
      <MotiView
        animate={animate}
        transition={transition}
        from={from}
        style={style}
        {...props}
      >
        {children}
      </MotiView>
    );
  } catch (error) {
    console.log('⚠️ MotiView fallback to SimpleFallbackView:', error instanceof Error ? error.message : String(error));
    return (
      <SimpleFallbackView style={style} {...props}>
        {children}
      </SimpleFallbackView>
    );
  }
};

export default SafeMotiView;