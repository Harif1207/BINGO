import { Tabs } from 'expo-router';
import { LayoutDashboard, MapPin, CheckSquare, User, Truck } from 'lucide-react-native';
import { View, Text } from 'react-native';
import { useTaskStore } from '@/stores/taskStore';

export default function CollectorTabsLayout() {
  const newRequestsCount = useTaskStore((state) => state.newRequestsCount);
  const clearNewRequestsCount = useTaskStore((state) => state.clearNewRequestsCount);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#10B981',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          backgroundColor: 'white',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
          options={{
            title: 'Dashboard',
            tabBarIcon: ({ color, size }) => (
              <LayoutDashboard size={size} color={color} />
            ),
          }}
      />
      <Tabs.Screen
        name="route"
          options={{
            title: 'Route',
            tabBarIcon: ({ color, size }) => <MapPin size={size} color={color} />,
          }}
      />
      <Tabs.Screen
        name="pickup"
        options={{
          title: 'Pickup',
          tabBarIcon: ({ color, size }) => (
            <View className="relative">
              <Truck size={size} color={color} />
              {newRequestsCount > 0 && (
                <View className="absolute -top-2 -right-2 bg-red-500 rounded-full min-w-[18px] h-[18px] flex items-center justify-center">
                  <Text className="text-white text-xs font-bold">
                    {newRequestsCount > 99 ? '99+' : newRequestsCount}
                  </Text>
                </View>
              )}
            </View>
          ),
        }}
        listeners={{
          tabPress: () => {
            // Clear notification count when pickup tab is pressed
            if (newRequestsCount > 0) {
              clearNewRequestsCount();
            }
          },
        }}
      />
      <Tabs.Screen
        name="completed"
          options={{
            title: 'Completed',
            tabBarIcon: ({ color, size }) => (
              <CheckSquare size={size} color={color} />
            ),
          }}
      />
      <Tabs.Screen
        name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
          }}
      />
    </Tabs>
  );
}
