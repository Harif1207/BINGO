import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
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

import { v4 as uuidv4 } from 'uuid';

// Data dummy hanya untuk lokasi UIGM, MDP, dan Mts
const dummyTasks = [
  {
    id: 'task-uigm',
    type: 'pickup-request',
    location: { latitude: -2.962500, longitude: 104.740200 },
    address: 'UIGM, Jl. Jendral Sudirman No.1',
    description: 'Pickup sampah organik dari UIGM',
    priority: 'medium',
    status: 'new',
    createdAt: new Date(),
    pickupRequest: undefined,
    smartBin: undefined,
    photoVerification: undefined,
    binId: undefined,
  },
  {
    id: 'task-mdp',
    type: 'pickup-request',
    location: { latitude: -2.962679, longitude: 104.740309 },
    address: 'MDP, Jl. Lingkaran 1, Dekat UIGM',
    description: 'Pickup sampah anorganik dari MDP',
    priority: 'high',
    status: 'in-progress',
    createdAt: new Date(),
    pickupRequest: undefined,
    smartBin: undefined,
    photoVerification: undefined,
    binId: undefined,
  },
  {
    id: 'task-mts',
    type: 'pickup-request',
    location: { latitude: -2.962800, longitude: 104.740500 },
    address: 'MTSN Palembang, Jl. Merdeka No.5',
    description: 'Pickup sampah B3 dari MTSN Palembang',
    priority: 'low',
    status: 'completed',
    createdAt: new Date(Date.now() - 86400000),
    pickupRequest: undefined,
    smartBin: undefined,
    photoVerification: {
      beforePhoto: undefined,
      afterPhoto: undefined,
      timestamp: new Date(Date.now() - 86300000),
    },
    binId: undefined,
  },
];

const dummyPickupRequests = [
  {
    id: 'pickup-uigm',
    userId: 'user-uigm',
    userName: 'UIGM',
    location: { latitude: -2.962500, longitude: 104.740200 },
    address: 'UIGM, Jl. Jendral Sudirman No.1',
    wasteType: 'organic',
    estimatedWeight: 2.5,
    status: 'pending',
    createdAt: new Date(),
    priority: 'medium',
  },
  {
    id: 'pickup-mdp',
    userId: 'user-mdp',
    userName: 'MDP',
    location: { latitude: -2.962679, longitude: 104.740309 },
    address: 'MDP, Jl. Lingkaran 1, Dekat UIGM',
    wasteType: 'recyclable',
    estimatedWeight: 1.2,
    status: 'assigned',
    createdAt: new Date(),
    priority: 'high',
    collectorId: 'collector-1',
    collectorName: 'Sopir Demo',
  },
  {
    id: 'pickup-mts',
    userId: 'user-mts',
    userName: 'MTSN Palembang',
    location: { latitude: -2.962800, longitude: 104.740500 },
    address: 'MTSN Palembang, Jl. Merdeka No.5',
    wasteType: 'hazardous',
    estimatedWeight: 0.8,
    status: 'completed',
    createdAt: new Date(Date.now() - 86400000),
    priority: 'low',
    completedAt: new Date(Date.now() - 86000000),
    bingoPointsAwarded: 10,
  },
];

export default function CollectorDashboardScreen() {
    // Inject data dummy ke store jika kosong (hanya untuk demo/development)
    const addTask = useTaskStore((state) => state.addTask);
    const addPickupRequest = useTaskStore((state) => state.addPickupRequest);
    useEffect(() => {
      if (tasks.length === 0) {
        dummyTasks.forEach((t) => addTask(t));
      }
      if (useTaskStore.getState().pickupRequests.length === 0) {
        dummyPickupRequests.forEach((p) => addPickupRequest(p));
      }
    }, []);
  const router = useRouter();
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
                status: 'in-progress',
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
    // Update status task dan pickupRequest ke completed
    updateTask(task.id, { status: 'completed' });
    if (task.pickupRequest) {
      updatePickupRequest(task.pickupRequest.id, { status: 'completed', completedAt: new Date() });
    }
    Alert.alert('Success', 'Task completed!');
    // Optionally, navigate to Done tab
    setSelectedTab('completed');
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
                    title="Verify & Complete"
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
