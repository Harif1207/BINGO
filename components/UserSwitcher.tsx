import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, User, Users, LogOut, UserCheck } from 'lucide-react-native';
import { Card } from './Card';
import { useAuthStore } from '@/stores/authStore';
import { triggerLightImpact } from '@/utils/hapticsSafe';

interface UserSwitcherProps {
  visible: boolean;
  onClose: () => void;
}

export default function UserSwitcher({ visible, onClose }: UserSwitcherProps) {
  const [isLoading, setIsLoading] = useState(false);
  const {
    activeSessions,
    currentSessionId,
    user: currentUser,
    switchUser,
    logoutUser,
    logoutAllUsers,
  } = useAuthStore();

  const handleSwitchUser = async (sessionId: string) => {
    if (sessionId === currentSessionId) {
      onClose();
      return;
    }

    setIsLoading(true);
    try {
      await triggerLightImpact();
      await switchUser(sessionId);
      onClose();
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Gagal mengganti user');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoutUser = (sessionId: string, userName: string) => {
    Alert.alert(
      'Logout User',
      `Apakah Anda yakin ingin logout ${userName}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              await logoutUser(sessionId);
              await triggerLightImpact();
            } catch (error: any) {
              Alert.alert('Error', error?.message || 'Gagal logout user');
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleLogoutAll = () => {
    Alert.alert(
      'Logout Semua User',
      'Apakah Anda yakin ingin logout semua user?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Logout Semua',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              await logoutAllUsers();
              await triggerLightImpact();
              onClose();
            } catch (error: any) {
              Alert.alert('Error', error?.message || 'Gagal logout semua user');
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const activeUsers = activeSessions.filter(session => session.isActive);

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return '#EF4444';
      case 'collector': return '#F59E0B';
      case 'user': return '#10B981';
      default: return '#6B7280';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'collector': return 'Collector';
      case 'user': return 'User';
      default: return role;
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <SafeAreaView className="flex-1 bg-black/50">
        <View className="flex-1 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[80%]">
            {/* Header */}
            <View className="flex-row items-center justify-between p-6 border-b border-secondary-200">
              <View className="flex-row items-center">
                <Users size={24} color="#10B981" />
                <Text className="ml-3 text-xl font-bold text-secondary-900">
                  User Switcher
                </Text>
              </View>
              <TouchableOpacity
                onPress={onClose}
                className="p-2 rounded-full bg-secondary-100"
                disabled={isLoading}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Loading Overlay */}
            {isLoading && (
              <View className="absolute inset-0 bg-white/80 z-10 flex items-center justify-center rounded-t-3xl">
                <ActivityIndicator size="large" color="#10B981" />
                <Text className="mt-2 text-secondary-600">Memproses...</Text>
              </View>
            )}

            {/* Content */}
            <ScrollView className="flex-1 p-6">
              {/* Current User Info */}
              <Text className="text-secondary-500 text-sm font-medium mb-3">
                PENGGUNA AKTIF SAAT INI
              </Text>
              
              {currentUser && (
                <Card variant="elevated" className="mb-6">
                  <View className="flex-row items-center p-4">
                    <View className="bg-primary/10 p-3 rounded-full mr-4">
                      <UserCheck size={24} color="#10B981" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-secondary-900 font-bold text-lg">
                        {currentUser.name}
                      </Text>
                      <Text className="text-secondary-600 text-sm">
                        {currentUser.email}
                      </Text>
                      <View className="flex-row items-center mt-1">
                        <View 
                          className="px-2 py-1 rounded-full mr-2"
                          style={{ backgroundColor: getRoleColor(currentUser.role) + '20' }}
                        >
                          <Text 
                            className="text-xs font-semibold"
                            style={{ color: getRoleColor(currentUser.role) }}
                          >
                            {getRoleLabel(currentUser.role)}
                          </Text>
                        </View>
                        {currentUser.bingoPoints !== undefined && (
                          <Text className="text-secondary-500 text-xs">
                            {currentUser.bingoPoints} BinGo Points
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>
                </Card>
              )}

              {/* All Active Users */}
              <Text className="text-secondary-500 text-sm font-medium mb-3">
                SEMUA USER AKTIF ({activeUsers.length})
              </Text>

              {activeUsers.map((session) => {
                const isCurrentUser = session.sessionId === currentSessionId;
                return (
                  <Card key={session.sessionId} className="mb-3">
                    <TouchableOpacity
                      onPress={() => handleSwitchUser(session.sessionId)}
                      className="flex-row items-center p-4"
                      disabled={isLoading}
                    >
                      <View className={`p-3 rounded-full mr-4 ${
                        isCurrentUser ? 'bg-primary/20' : 'bg-secondary-100'
                      }`}>
                        <User size={20} color={isCurrentUser ? '#10B981' : '#6B7280'} />
                      </View>
                      
                      <View className="flex-1">
                        <Text className={`font-semibold ${
                          isCurrentUser ? 'text-primary' : 'text-secondary-900'
                        }`}>
                          {session.user.name}
                        </Text>
                        <Text className="text-secondary-600 text-sm">
                          {session.user.email}
                        </Text>
                        <View className="flex-row items-center mt-1">
                          <View 
                            className="px-2 py-1 rounded-full mr-2"
                            style={{ backgroundColor: getRoleColor(session.user.role) + '20' }}
                          >
                            <Text 
                              className="text-xs font-semibold"
                              style={{ color: getRoleColor(session.user.role) }}
                            >
                              {getRoleLabel(session.user.role)}
                            </Text>
                          </View>
                          <Text className="text-secondary-400 text-xs">
                            Last: {new Date(session.lastLoginAt).toLocaleTimeString('id-ID', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </Text>
                        </View>
                      </View>

                      <TouchableOpacity
                        onPress={() => handleLogoutUser(session.sessionId, session.user.name)}
                        className="p-2 ml-2"
                        disabled={isLoading}
                      >
                        <LogOut size={16} color="#EF4444" />
                      </TouchableOpacity>
                    </TouchableOpacity>
                  </Card>
                );
              })}

              {activeUsers.length === 0 && (
                <Card className="p-6">
                  <Text className="text-center text-secondary-500">
                    Tidak ada user aktif
                  </Text>
                </Card>
              )}
            </ScrollView>

            {/* Footer Actions */}
            {activeUsers.length > 1 && (
              <View className="p-6 border-t border-secondary-200">
                <TouchableOpacity
                  onPress={handleLogoutAll}
                  className="bg-red-500 py-3 rounded-xl flex-row items-center justify-center"
                  disabled={isLoading}
                >
                  <LogOut size={20} color="white" />
                  <Text className="text-white font-semibold ml-2">
                    Logout Semua User
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}