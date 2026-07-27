import { View, type DimensionValue } from 'react-native';
import SafeMotiView from './SafeMotiView';
import Constants from 'expo-constants';

// Conditional import for moti skeleton
let Skeleton: any = null;
const isExpoGo = Constants.appOwnership === 'expo';

if (!isExpoGo) {
  try {
    const { Skeleton: MotiSkeleton } = require('moti/skeleton');
    Skeleton = MotiSkeleton;
  } catch (error) {
    console.log('Skeleton component not available:', error);
  }
}

// Fallback Skeleton component
const FallbackSkeleton = ({
  width = '100%' as DimensionValue,
  height = 20 as DimensionValue,
}: {
  width?: DimensionValue;
  height?: DimensionValue;
}) => (
  <View 
    style={{ 
      width, 
      height, 
      backgroundColor: '#f3f4f6', 
      borderRadius: 4 
    }} 
  />
);

interface SkeletonLoaderProps {
  type?: 'card' | 'list' | 'dashboard';
}

export default function SkeletonLoader({ type = 'card' }: SkeletonLoaderProps) {
  const SafeSkeletonComponent = Skeleton || FallbackSkeleton;
  const Spacer = ({ height = 16 }: { height?: number }) => <View style={{ height }} />;

  if (type === 'dashboard') {
    return (
      <View className="p-4">
        {/* Header Skeleton */}
        <SafeMotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 500 }}
        >
          <SafeSkeletonComponent colorMode="light" width="60%" height={24} radius={8} />
          <Spacer height={8} />
          <SafeSkeletonComponent colorMode="light" width="40%" height={16} radius={8} />
        </SafeMotiView>

        <Spacer height={24} />

        {/* Stats Cards */}
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Skeleton colorMode="light" height={100} radius={12} />
          </View>
          <View className="flex-1">
            <Skeleton colorMode="light" height={100} radius={12} />
          </View>
        </View>

        <Spacer height={20} />

        {/* Content Cards */}
        {[1, 2, 3].map((i) => (
          <View key={i} className="mb-4">
            <Skeleton colorMode="light" height={120} radius={12} />
          </View>
        ))}
      </View>
    );
  }

  if (type === 'list') {
    return (
      <View className="p-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <View key={i} className="mb-4 flex-row items-center">
            <Skeleton colorMode="light" width={60} height={60} radius={12} />
            <View className="flex-1 ml-3">
              <Skeleton colorMode="light" width="70%" height={16} radius={8} />
              <Spacer height={8} />
              <Skeleton colorMode="light" width="50%" height={12} radius={8} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  // Default card skeleton
  return (
    <View className="p-4">
      <SafeMotiView
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 500 }}
      >
        <SafeSkeletonComponent colorMode="light" height={200} radius={16} />
        <Spacer />
        <SafeSkeletonComponent colorMode="light" width="80%" height={20} radius={8} />
        <Spacer height={8} />
        <SafeSkeletonComponent colorMode="light" width="60%" height={16} radius={8} />
      </SafeMotiView>
    </View>
  );
}
