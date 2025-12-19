import React, { forwardRef } from 'react';
import {
  TextInput,
  TextInputProps,
  View,
  Text,
} from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, leftIcon, rightIcon, className = '', ...props }, ref) => {
    return (
      <View className="mb-4">
        {label && (
          <Text className="text-secondary-700 font-medium mb-2 text-sm">
            {label}
          </Text>
        )}
        <View
          className={`flex-row items-center bg-white border-2 ${
            error ? 'border-danger' : 'border-secondary-200'
          } rounded-xl px-4 py-3`}
        >
          {leftIcon && <View className="mr-2">{leftIcon}</View>}
          <TextInput
            ref={ref}
            className={`flex-1 text-base text-secondary-900 ${className}`}
            placeholderTextColor="#9CA3AF"
            {...props}
          />
          {rightIcon && <View className="ml-2">{rightIcon}</View>}
        </View>
        {error && (
          <Text className="text-danger text-xs mt-1 ml-1">{error}</Text>
        )}
      </View>
    );
  }
);

Input.displayName = 'Input';
