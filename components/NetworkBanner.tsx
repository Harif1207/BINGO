import { useEffect } from 'react';
import { View, Text } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { useNetworkStore } from '@/stores/networkStore';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring,
  withSequence,
  withTiming
} from 'react-native-reanimated';

export default function NetworkBanner() {
  const { isConnected, pendingQueue } = useNetworkStore();
  const translateY = useSharedValue(-100);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (!isConnected) {
      // Slide down when offline
      translateY.value = withSpring(0, { damping: 15 });
      opacity.value = withTiming(1, { duration: 300 });
    } else {
      // Slide up when online
      translateY.value = withSequence(
        withSpring(-10, { damping: 15 }),
        withTiming(-100, { duration: 300 })
      );
      opacity.value = withTiming(0, { duration: 300 });
    }
  }, [isConnected]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[animatedStyle]}
      className="absolute top-0 left-0 right-0 z-50 bg-red-600 px-4 py-3 flex-row items-center shadow-lg"
    >
      <WifiOff size={20} color="white" />
      <View className="flex-1 ml-3">
        <Text className="text-white font-bold text-sm">No Internet Connection</Text>
        {pendingQueue.length > 0 && (
          <Text className="text-white text-xs mt-0.5">
            {pendingQueue.length} item(s) will sync when online
          </Text>
        )}
      </View>
    </Animated.View>
  );
}
