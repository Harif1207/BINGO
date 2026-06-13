import React from 'react';
import { View, ViewProps } from 'react-native';

// Ultra-safe fallback component - no animations at all
export const SimpleFallbackView: React.FC<ViewProps & { 
  animate?: any; 
  transition?: any; 
  from?: any; 
  children?: React.ReactNode;
}> = ({ animate, transition, from, children, style, ...props }) => {
  return (
    <View style={style} {...props}>
      {children}
    </View>
  );
};

export default SimpleFallbackView;