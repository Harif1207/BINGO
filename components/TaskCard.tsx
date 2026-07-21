import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Task } from '@/types';
import { GlassCard } from './ui/GlassCard';
import { StatusBadge, statusToVariant } from './ui/StatusBadge';
import { MapPin, AlertCircle, Trash2, Clock, Image as ImageIcon } from 'lucide-react-native';

interface TaskCardProps {
  task: Task;
  onPress?: () => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onPress }) => {
  const formatDate = (date: Date) =>
    new Date(date).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

  const priorityVariant =
    task.priority === 'high'
      ? 'critical'
      : task.priority === 'medium'
        ? 'warning'
        : 'success';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
      <GlassCard
        padding="md"
        highlighted={task.type === 'smart-bin-alert' && task.status === 'new'}
      >
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-row items-center flex-1 pr-2">
            {task.type === 'smart-bin-alert' ? (
              <AlertCircle size={18} color="#F87171" />
            ) : (
              <Trash2 size={18} color="#34D399" />
            )}
            <Text className="ml-2 font-semibold text-white text-sm flex-1">
              {task.type === 'smart-bin-alert' ? 'Alert Tong IoT' : 'Request Warga'}
            </Text>
          </View>
          <View className="flex-row gap-1.5">
            <StatusBadge label={task.priority} variant={priorityVariant} />
            <StatusBadge
              label={task.status.replace('-', ' ')}
              variant={statusToVariant(task.status)}
            />
          </View>
        </View>

        <View className="flex-row items-start mb-2">
          <MapPin size={14} color="#9CA3AF" />
          <Text className="ml-2 text-secondary-400 text-sm flex-1">{task.address}</Text>
        </View>

        <Text className="text-secondary-300 text-sm mb-3">{task.description}</Text>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Clock size={12} color="#6B7280" />
            <Text className="ml-1 text-secondary-500 text-xs">
              {formatDate(task.createdAt)}
            </Text>
          </View>
          {task.proofUrl ? (
            <View className="flex-row items-center">
              <ImageIcon size={12} color="#34D399" />
              <Text className="ml-1 text-mint text-xs font-medium">Ada bukti</Text>
            </View>
          ) : null}
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
};
