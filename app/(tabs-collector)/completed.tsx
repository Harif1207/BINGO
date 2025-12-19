import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, TaskCard } from '@/components';
import { useTaskStore } from '@/stores/taskStore';
import { CheckCircle, Award } from 'lucide-react-native';

export default function CollectorCompletedScreen() {
  const tasks = useTaskStore((state) => state.tasks);
  const completedTasks = tasks.filter((task) => task.status === 'completed');

  const totalCollections = completedTasks.length;
  const totalWeight = completedTasks.reduce((sum, task) => {
    return sum + (task.pickupRequest?.estimatedWeight || 0);
  }, 0);

  return (
    <SafeAreaView className="flex-1 bg-secondary-50">
      <View className="px-6 py-4 bg-white border-b border-secondary-200">
        <Text className="text-secondary-900 text-2xl font-bold">Completed</Text>
        <Text className="text-secondary-600 text-sm mt-1">
          {completedTasks.length} completed task{completedTasks.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <ScrollView className="flex-1 px-6 py-4">
        {/* Performance Stats */}
        <Card variant="elevated" className="mb-6 bg-primary">
          <View className="flex-row items-center mb-3">
            <View className="bg-white/20 p-2 rounded-full">
              <Award size={20} color="white" />
            </View>
            <Text className="ml-3 text-white text-lg font-bold">
              Performance Stats
            </Text>
          </View>
          <View className="flex-row justify-between mb-2">
            <Text className="text-white/80">Total Collections</Text>
            <Text className="text-white font-bold">{totalCollections}</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-white/80">Total Waste Collected</Text>
            <Text className="text-white font-bold">{totalWeight.toFixed(1)} kg</Text>
          </View>
        </Card>

        {/* Completed Tasks */}
        {completedTasks.length > 0 ? (
          completedTasks.map((task) => (
            <View key={task.id} className="mb-3">
              <TaskCard task={task} />
            </View>
          ))
        ) : (
          <Card variant="outlined" className="items-center py-8">
            <CheckCircle size={48} color="#10B981" />
            <Text className="text-secondary-600 text-center mt-4">
              No completed tasks yet
            </Text>
            <Text className="text-secondary-500 text-sm text-center mt-2">
              Complete tasks to see them here
            </Text>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
