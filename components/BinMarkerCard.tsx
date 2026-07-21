import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SmartBin } from '@/types';
import { GlassCard } from './ui/GlassCard';
import { StatusBadge } from './ui/StatusBadge';
import { Trash2, MapPin, AlertTriangle } from 'lucide-react-native';
import {
  formatFillLevel,
  getBinMarkerColor,
  getBinStatusLabel,
} from '@/utils/binHelpers';

interface BinMarkerCardProps {
  bin: SmartBin;
  onPress?: () => void;
}

export const BinMarkerCard: React.FC<BinMarkerCardProps> = ({ bin, onPress }) => {
  const color = getBinMarkerColor(bin.fillLevel);
  const variant =
    bin.fillLevel >= 90
      ? 'critical'
      : bin.fillLevel >= 70
        ? 'warning'
        : 'success';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <GlassCard padding="md" highlighted={bin.fillLevel >= 90}>
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-row items-center flex-1 pr-2">
            <Trash2 size={20} color={color} />
            <Text className="ml-2 font-semibold text-white text-base flex-1" numberOfLines={1}>
              {bin.name || 'Tong Pintar'}
            </Text>
          </View>
          <StatusBadge label={getBinStatusLabel(bin.fillLevel)} variant={variant} />
        </View>

        <View className="flex-row items-start mb-2">
          <MapPin size={14} color="#9CA3AF" />
          <Text className="ml-2 text-secondary-400 text-sm flex-1">
            {bin.location?.address || bin.address}
          </Text>
        </View>

        <View className="mt-2">
          <View className="flex-row justify-between mb-2">
            <Text className="text-secondary-400 text-sm">Level isi</Text>
            <Text className="text-white font-semibold text-sm">
              {formatFillLevel(bin.fillLevel)} · {bin.capacity || 120}L
            </Text>
          </View>
          <View className="w-full bg-forest-surface rounded-full h-2 mb-3 overflow-hidden">
            <View
              className="h-2 rounded-full"
              style={{
                width: `${Math.min(100, bin.fillLevel)}%`,
                backgroundColor: color,
              }}
            />
          </View>

          <View className="flex-row justify-between">
            <Text className="text-secondary-500 text-xs">
              Baterai: {bin.batteryLevel ?? '—'}%
            </Text>
            <Text className="text-secondary-500 text-xs">
              Suhu: {bin.temperature ?? '—'}°C
            </Text>
          </View>

          {bin.lastUpdated ? (
            <Text className="text-xs text-secondary-600 mt-2">
              Update: {new Date(bin.lastUpdated).toLocaleString('id-ID')}
            </Text>
          ) : null}
        </View>

        {bin.fillLevel >= 90 && (
          <View className="flex-row items-center mt-3 bg-red-500/15 p-2 rounded-lg border border-red-500/30">
            <AlertTriangle size={14} color="#F87171" />
            <Text className="ml-2 text-red-300 text-xs font-medium">
              Perlu pengangkutan segera
            </Text>
          </View>
        )}
      </GlassCard>
    </TouchableOpacity>
  );
};
