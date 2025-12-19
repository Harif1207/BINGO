import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Task } from '@/types';
import { Card } from './Card';
import { MapPin, AlertCircle, Trash2, Clock } from 'lucide-react-native';

interface TaskCardProps {
  task: Task;
  onPress?: () => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onPress }) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-danger';
      case 'medium':
        return 'bg-warning';
      default:
        return 'bg-success';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-500';
      case 'in-progress':
        return 'bg-warning';
      case 'completed':
        return 'bg-success';
      default:
        return 'bg-secondary-400';
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <TouchableOpacity onPress={onPress}>
      <Card variant="elevated" className="mb-3">
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-row items-center flex-1">
            {task.type === 'smart-bin-alert' ? (
              <AlertCircle size={20} color="#EF4444" />
            ) : (
              <Trash2 size={20} color="#10B981" />
            )}
            <Text className="ml-2 font-semibold text-secondary-900 text-base flex-1">
              {task.type === 'smart-bin-alert' ? 'Smart Bin Alert' : 'Pickup Request'}
            </Text>
          </View>
          <View className="flex-row gap-2">
            <View
              className={`${getPriorityColor(task.priority)} px-2 py-1 rounded-full`}
            >
              <Text className="text-white text-xs font-bold uppercase">
                {task.priority}
              </Text>
            </View>
            <View
              className={`${getStatusBadgeColor(task.status)} px-2 py-1 rounded-full`}
            >
              <Text className="text-white text-xs font-bold capitalize">
                {task.status.replace('-', ' ')}
              </Text>
            </View>
          </View>
        </View>

        <View className="flex-row items-start mb-2">
          <MapPin size={16} color="#6B7280" />
          <Text className="ml-2 text-secondary-600 text-sm flex-1">
            {task.address}
          </Text>
        </View>

        <Text className="text-secondary-700 text-sm mb-3">
          {task.description}
        </Text>

        <View className="flex-row items-center">
          <Clock size={14} color="#6B7280" />
          <Text className="ml-1 text-secondary-500 text-xs">
            {formatDate(task.createdAt)}
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
};
