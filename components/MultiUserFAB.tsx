import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { Users } from 'lucide-react-native';
import { useAuthStore } from '@/stores/authStore';
import { triggerLightImpact } from '@/utils/hapticsSafe';

interface MultiUserFABProps {
  onPress: () => void;
  className?: string;
}

export default function MultiUserFAB({ onPress, className = '' }: MultiUserFABProps) {
  const { getAllActiveSessions } = useAuthStore();
  const activeUserCount = getAllActiveSessions().length;

  // Don't show if only one user
  if (activeUserCount <= 1) return null;

  const handlePress = async () => {
    await triggerLightImpact();
    onPress();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      className={`absolute bottom-6 right-6 bg-primary rounded-full shadow-lg ${className}`}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
      }}
    >
      <View className="flex-row items-center px-4 py-3">
        <Users size={20} color="white" />
        <Text className="text-white font-semibold ml-2">{activeUserCount}</Text>
      </View>
    </TouchableOpacity>
  );
}