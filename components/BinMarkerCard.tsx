import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SmartBin } from '@/types';
import { Card } from './Card';
import { Trash2, MapPin, AlertTriangle } from 'lucide-react-native';

interface BinMarkerCardProps {
  bin: SmartBin;
  onPress?: () => void;
}

export const BinMarkerCard: React.FC<BinMarkerCardProps> = ({ bin, onPress }) => {
  const getStatusColor = (fillLevel: number) => {
    if (fillLevel >= 90) return 'bg-danger';
    if (fillLevel >= 50) return 'bg-warning';
    return 'bg-success';
  };

  const getStatusText = (fillLevel: number) => {
    if (fillLevel >= 90) return 'Critical';
    if (fillLevel >= 50) return 'Medium';
    return 'Low';
  };

  return (
    <TouchableOpacity onPress={onPress}>
      <Card variant="elevated" className="w-64">
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-row items-center">
            <Trash2 size={20} color="#10B981" />
            <Text className="ml-2 font-semibold text-secondary-900 text-base">
              Smart Bin
            </Text>
          </View>
          <View
            className={`${getStatusColor(
              bin.fillLevel
            )} px-3 py-1 rounded-full`}
          >
            <Text className="text-white text-xs font-bold">
              {getStatusText(bin.fillLevel)}
            </Text>
          </View>
        </View>

        <View className="flex-row items-start mb-2">
          <MapPin size={16} color="#6B7280" />
          <Text className="ml-2 text-secondary-600 text-sm flex-1">
            {bin.address}
          </Text>
        </View>

        <View className="mt-3">
          <View className="flex-row justify-between mb-2">
            <Text className="text-secondary-600 text-sm">Fill Level</Text>
            <Text className="text-secondary-900 font-semibold text-sm">
              {Math.round(bin.fillLevel)}%
            </Text>
          </View>
          <View className="w-full bg-secondary-200 rounded-full h-2">
            <View
              className={`${getStatusColor(bin.fillLevel)} h-2 rounded-full`}
              style={{ width: `${bin.fillLevel}%` }}
            />
          </View>
        </View>

        {bin.fillLevel >= 90 && (
          <View className="flex-row items-center mt-3 bg-red-50 p-2 rounded-lg">
            <AlertTriangle size={16} color="#EF4444" />
            <Text className="ml-2 text-danger text-xs font-medium">
              Requires immediate attention
            </Text>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
};
