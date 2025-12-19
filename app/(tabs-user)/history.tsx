import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components';
import { useTaskStore } from '@/stores/taskStore';
import { Clock, CheckCircle, XCircle } from 'lucide-react-native';

export default function UserHistoryScreen() {
  const pickupRequests = useTaskStore((state) => state.pickupRequests);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={20} color="#10B981" />;
      case 'cancelled':
        return <XCircle size={20} color="#EF4444" />;
      default:
        return <Clock size={20} color="#F59E0B" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-success';
      case 'cancelled':
        return 'text-danger';
      default:
        return 'text-warning';
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-secondary-50">
      <View className="px-6 py-4 bg-white border-b border-secondary-200">
        <Text className="text-secondary-900 text-2xl font-bold">History</Text>
        <Text className="text-secondary-600 text-sm mt-1">
          {pickupRequests.length} total requests
        </Text>
      </View>

      <ScrollView className="flex-1 px-6 py-4">
        {pickupRequests.length > 0 ? (
          pickupRequests.map((request) => (
            <Card key={request.id} variant="elevated" className="mb-3">
              <View className="flex-row items-start justify-between mb-3">
                <View className="flex-1">
                  <View className="flex-row items-center mb-2">
                    {getStatusIcon(request.status)}
                    <Text
                      className={`ml-2 font-semibold capitalize ${getStatusColor(
                        request.status
                      )}`}
                    >
                      {request.status}
                    </Text>
                  </View>
                  <Text className="text-secondary-900 font-semibold text-base mb-1">
                    {request.wasteType.charAt(0).toUpperCase() +
                      request.wasteType.slice(1)}{' '}
                    Waste
                  </Text>
                  <Text className="text-secondary-600 text-sm mb-2">
                    {request.address}
                  </Text>
                </View>
                <View className="bg-primary-50 px-3 py-1 rounded-full">
                  <Text className="text-primary font-semibold text-sm">
                    {request.estimatedWeight}kg
                  </Text>
                </View>
              </View>

              <View className="border-t border-secondary-200 pt-3 flex-row justify-between">
                <View>
                  <Text className="text-secondary-500 text-xs">Requested</Text>
                  <Text className="text-secondary-700 text-sm">
                    {formatDate(request.createdAt)}
                  </Text>
                </View>
                {request.completedAt && (
                  <View>
                    <Text className="text-secondary-500 text-xs">Completed</Text>
                    <Text className="text-secondary-700 text-sm">
                      {formatDate(request.completedAt)}
                    </Text>
                  </View>
                )}
              </View>

              {request.collectorName && (
                <View className="mt-2">
                  <Text className="text-secondary-500 text-xs">Collector</Text>
                  <Text className="text-secondary-700 text-sm">
                    {request.collectorName}
                  </Text>
                </View>
              )}
            </Card>
          ))
        ) : (
          <Card variant="outlined" className="items-center py-8">
            <Text className="text-secondary-600 text-center">
              No pickup history yet
            </Text>
            <Text className="text-secondary-500 text-sm text-center mt-2">
              Request your first pickup to get started!
            </Text>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
