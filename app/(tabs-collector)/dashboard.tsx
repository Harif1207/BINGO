import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Button, TaskCard } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { useTaskStore } from '@/stores/taskStore';
import { useBinStore } from '@/stores/binStore';
import {
  AlertTriangle,
  Clock,
  CheckCircle,
  TrendingUp,
  Package,
} from 'lucide-react-native';
import { Task } from '@/types';

export default function CollectorDashboardScreen() {
  const user = useAuthStore((state) => state.user);
  const tasks = useTaskStore((state) => state.tasks);
  const updateTask = useTaskStore((state) => state.updateTask);
  const updatePickupRequest = useTaskStore((state) => state.updatePickupRequest);
  const getCriticalBins = useBinStore((state) => state.getCriticalBins);

  const [selectedTab, setSelectedTab] = useState<'new' | 'in-progress' | 'completed'>(
    'new'
  );

  const newTasks = tasks.filter((task) => task.status === 'new');
  const inProgressTasks = tasks.filter((task) => task.status === 'in-progress');
  const completedTasks = tasks.filter((task) => task.status === 'completed');
  const criticalBins = getCriticalBins();

  const handleAcceptTask = (task: Task) => {
    Alert.alert(
      'Accept Task',
      'Do you want to accept this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => {
            updateTask(task.id, { status: 'in-progress' });
            if (task.pickupRequest) {
              updatePickupRequest(task.pickupRequest.id, {
                status: 'assigned',
                collectorId: user?.id,
                collectorName: user?.name,
              });
            }
            Alert.alert('Success', 'Task accepted! Check the Route tab for navigation.');
          },
        },
      ]
    );
  };

  const handleCompleteTask = (task: Task) => {
    Alert.alert(
      'Complete Task',
      'Mark this task as completed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: () => {
            updateTask(task.id, { status: 'completed' });
            if (task.pickupRequest) {
              updatePickupRequest(task.pickupRequest.id, {
                status: 'completed',
                completedAt: new Date(),
              });
            }
            Alert.alert('Success', 'Task completed!');
          },
        },
      ]
    );
  };

  const getTabTasks = () => {
    switch (selectedTab) {
      case 'new':
        return newTasks;
      case 'in-progress':
        return inProgressTasks;
      case 'completed':
        return completedTasks;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-secondary-50">
      <ScrollView className="flex-1">
        {/* Header */}
        <View className="bg-primary px-6 py-8 rounded-b-3xl">
          <Text className="text-white/80 text-sm">Welcome back,</Text>
          <Text className="text-white text-2xl font-bold mb-4">
            {user?.name || 'Collector'}
          </Text>

          {/* Quick Stats */}
          <View className="flex-row gap-3">
            <Card variant="elevated" className="flex-1 bg-white/10 border-white/20">
              <Text className="text-white/80 text-xs mb-1">New Tasks</Text>
              <Text className="text-white text-2xl font-bold">
                {newTasks.length}
              </Text>
            </Card>
            <Card variant="elevated" className="flex-1 bg-white/10 border-white/20">
              <Text className="text-white/80 text-xs mb-1">In Progress</Text>
              <Text className="text-white text-2xl font-bold">
                {inProgressTasks.length}
              </Text>
            </Card>
            <Card variant="elevated" className="flex-1 bg-white/10 border-white/20">
              <Text className="text-white/80 text-xs mb-1">Completed</Text>
              <Text className="text-white text-2xl font-bold">
                {completedTasks.length}
              </Text>
            </Card>
          </View>
        </View>

        <View className="px-6 py-6">
          {/* Critical Alerts */}
          {criticalBins.length > 0 && (
            <Card variant="elevated" className="bg-red-50 border-2 border-danger mb-6">
              <View className="flex-row items-center mb-3">
                <AlertTriangle size={24} color="#EF4444" />
                <Text className="ml-2 text-danger text-lg font-bold">
                  Critical Alerts
                </Text>
              </View>
              <Text className="text-secondary-700 mb-2">
                {criticalBins.length} smart bin{criticalBins.length > 1 ? 's' : ''} require
                immediate attention (90%+ full)
              </Text>
              {criticalBins.map((bin) => (
                <View
                  key={bin.id}
                  className="bg-white rounded-lg p-3 mt-2 flex-row justify-between items-center"
                >
                  <View className="flex-1">
                    <Text className="text-secondary-900 font-semibold">
                      {bin.address}
                    </Text>
                    <Text className="text-danger text-sm">
                      {Math.round(bin.fillLevel)}% Full
                    </Text>
                  </View>
                  <View className="bg-danger px-3 py-1 rounded-full">
                    <Text className="text-white text-xs font-bold">URGENT</Text>
                  </View>
                </View>
              ))}
            </Card>
          )}

          {/* Task Tabs */}
          <View className="flex-row mb-4 bg-white rounded-xl p-1">
            <TouchableOpacity
              className={`flex-1 py-3 rounded-lg ${
                selectedTab === 'new' ? 'bg-primary' : 'bg-transparent'
              }`}
              onPress={() => setSelectedTab('new')}
            >
              <Text
                className={`text-center font-semibold ${
                  selectedTab === 'new' ? 'text-white' : 'text-secondary-600'
                }`}
              >
                New ({newTasks.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 py-3 rounded-lg ${
                selectedTab === 'in-progress' ? 'bg-primary' : 'bg-transparent'
              }`}
              onPress={() => setSelectedTab('in-progress')}
            >
              <Text
                className={`text-center font-semibold ${
                  selectedTab === 'in-progress' ? 'text-white' : 'text-secondary-600'
                }`}
              >
                Active ({inProgressTasks.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className={`flex-1 py-3 rounded-lg ${
                selectedTab === 'completed' ? 'bg-primary' : 'bg-transparent'
              }`}
              onPress={() => setSelectedTab('completed')}
            >
              <Text
                className={`text-center font-semibold ${
                  selectedTab === 'completed' ? 'text-white' : 'text-secondary-600'
                }`}
              >
                Done ({completedTasks.length})
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tasks List */}
          {getTabTasks().length > 0 ? (
            getTabTasks().map((task) => (
              <View key={task.id} className="mb-3">
                <TaskCard task={task} />
                {selectedTab === 'new' && (
                  <Button
                    title="Accept Task"
                    onPress={() => handleAcceptTask(task)}
                    className="mt-2"
                  />
                )}
                {selectedTab === 'in-progress' && (
                  <Button
                    title="Complete Task"
                    variant="secondary"
                    onPress={() => handleCompleteTask(task)}
                    className="mt-2"
                  />
                )}
              </View>
            ))
          ) : (
            <Card variant="outlined" className="items-center py-8">
              <Text className="text-secondary-600 text-center">
                {selectedTab === 'new' && 'No new tasks available'}
                {selectedTab === 'in-progress' && 'No tasks in progress'}
                {selectedTab === 'completed' && 'No completed tasks yet'}
              </Text>
            </Card>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
