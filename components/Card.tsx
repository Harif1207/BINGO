import React from 'react';
import { View, ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  variant?: 'default' | 'elevated' | 'outlined';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  className = '',
  ...props
}) => {
  const variantStyles = {
    default: 'bg-white rounded-2xl p-4',
    elevated: 'bg-white rounded-2xl p-4 shadow-lg elevation-4',
    outlined: 'bg-white rounded-2xl p-4 border-2 border-secondary-200',
  };

  return (
    <View className={`${variantStyles[variant]} ${className}`} {...props}>
      {children}
    </View>
  );
};
