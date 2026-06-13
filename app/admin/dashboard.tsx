import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ShieldCheck, 
  Users, 
  AlertCircle, 
  Key, 
  CheckCircle, 
  XCircle,
  LogOut,
  MessageSquare,
  Copy
} from 'lucide-react-native';
import { Button, Card, UserSwitcher } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { useBinStore } from '@/stores/binStore';
import { useMultiUser } from '@/utils/useMultiUser';
import { MapViewWrapper } from '@/components/MapViewWrapper';
import { Marker, Callout } from 'react-native-maps';
import { ForgotPasswordRequest } from '@/types';
import * as Clipboard from 'expo-clipboard';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';

// Mock Collectors for tracking simulation
const MOCK_COLLECTORS = [
  { id: 'c1', name: 'Budi (Sopir)', lat: -2.9700, lng: 104.7700, status: 'active' },
  { id: 'c2', name: 'Anto (Sopir)', lat: -2.9800, lng: 104.7600, status: 'busy' },
  { id: 'c3', name: 'Wawan (Sopir)', lat: -2.9650, lng: 104.7500, status: 'active' },
];

export default function AdminDashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const forgotPasswordRequests = useAuthStore((state) => state.forgotPasswordRequests);
  const generateSecurityToken = useAuthStore((state) => state.generateSecurityToken);
  const resolveForgotPasswordRequest = useAuthStore((state) => state.resolveForgotPasswordRequest);
  const loadForgotPasswordData = useAuthStore((state) => state.loadForgotPasswordData);
  
  const bins = useBinStore((state) => state.bins);
  const { showUserSwitcher, activeUserCount, hasMultipleUsers, openUserSwitcher, closeUserSwitcher } = useMultiUser();

  const [selectedTab, setSelectedTab] = useState<'reset-password' | 'complaints' | 'monitoring'>('reset-password');
  const [selectedRequest, setSelectedRequest] = useState<ForgotPasswordRequest | null>(null);
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [generatedToken, setGeneratedToken] = useState('');

  // Load forgot password requests on mount
  useEffect(() => {
    loadForgotPasswordData();
  }, []);

  // Mock complaints data
  const [complaints] = useState([
    {
      id: '1',
      userId: 'user-1',
      userName: 'Warga Demo',
      userRole: 'user' as const,
      subject: 'Sampah belum diambil',
      description: 'Sudah 3 hari request pickup tapi belum ada sopir yang datang',
      category: 'service' as const,
      status: 'open' as const,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      id: '2',
      userId: 'collector-1',
      userName: 'Sopir Demo',
      userRole: 'collector' as const,
      subject: 'Aplikasi sering crash',
      description: 'Saat membuka map, aplikasi sering keluar sendiri',
      category: 'technical' as const,
      status: 'in-progress' as const,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
  ]);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Apakah Anda yakin ingin keluar?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const handleGenerateToken = async (request: ForgotPasswordRequest) => {
    if (request.status === 'resolved') {
      Alert.alert('Info', 'Request ini sudah di-resolve sebelumnya.');
      return;
    }

    const token = await generateSecurityToken(request.userId, request.email);
    setGeneratedToken(token.token);
    setSelectedRequest(request);
    setShowTokenModal(true);
  };

  const handleCopyToken = async () => {
    await Clipboard.setStringAsync(generatedToken);
    Alert.alert('Berhasil', 'Token berhasil disalin ke clipboard!');
  };

  const handleConfirmToken = async () => {
    if (selectedRequest) {
      await resolveForgotPasswordRequest(selectedRequest.id, generatedToken);
      Alert.alert(
        'Berhasil',
        `PIN telah digenerate untuk ${selectedRequest.email}. Kirimkan PIN ini kepada user.`
      );
      setShowTokenModal(false);
      setSelectedRequest(null);
      setGeneratedToken('');
    }
  };

  const pendingRequests = forgotPasswordRequests.filter((r) => r.status === 'pending');
  const resolvedRequests = forgotPasswordRequests.filter((r) => r.status === 'resolved');

  return (
    <SafeAreaView className="flex-1 bg-secondary-50">
      {/* Header */}
      <View className="bg-primary px-6 py-4 flex-row items-center justify-between">
        <View>
          <Text className="text-white text-2xl font-bold">Admin Dashboard</Text>
          <Text className="text-white/80 text-sm mt-1">
            {user?.name || 'Admin'}
          </Text>
        </View>
        <View className="flex-row items-center gap-3">
          {hasMultipleUsers && (
            <TouchableOpacity
              onPress={openUserSwitcher}
              className="bg-white/20 p-3 rounded-full"
            >
              <Users size={20} color="#fff" />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={handleLogout}
            className="bg-white/20 p-3 rounded-full"
          >
            <LogOut size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tab Selector */}
      <View className="bg-white px-4 py-3 flex-row border-b border-secondary-200 gap-2">
        <TouchableOpacity
          className={`flex-1 py-3 rounded-lg justify-center ${
            selectedTab === 'reset-password' ? 'bg-primary' : 'bg-gray-100'
          }`}
          onPress={() => setSelectedTab('reset-password')}
        >
          <Text
            className={`text-center font-semibold text-xs ${
              selectedTab === 'reset-password' ? 'text-white' : 'text-secondary-600'
            }`}
          >
            🔐 Reset PIN
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className={`flex-1 py-3 rounded-lg justify-center ${
            selectedTab === 'monitoring' ? 'bg-primary' : 'bg-gray-100'
          }`}
          onPress={() => setSelectedTab('monitoring')}
        >
          <Text
            className={`text-center font-semibold text-xs ${
              selectedTab === 'monitoring' ? 'text-white' : 'text-secondary-600'
            }`}
          >
            🗺️ Monitoring
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className={`flex-1 py-3 rounded-lg justify-center ${
            selectedTab === 'complaints' ? 'bg-primary' : 'bg-gray-100'
          }`}
          onPress={() => setSelectedTab('complaints')}
        >
          <Text
            className={`text-center font-semibold text-xs ${
              selectedTab === 'complaints' ? 'text-white' : 'text-secondary-600'
            }`}
          >
            💬 Complaints
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-6 py-4">
        {/* Reset Password Section */}
        {selectedTab === 'reset-password' && (
          <View>
            {/* Info Card */}
            <Card className="p-4 mb-4 bg-blue-50 border border-blue-200">
              <View className="flex-row items-start">
                <AlertCircle size={20} color="#3B82F6" />
                <View className="flex-1 ml-3">
                  <Text className="text-blue-900 font-semibold mb-1">
                    Request PIN Reset Password
                  </Text>
                  <Text className="text-blue-700 text-xs leading-5">
                    Ketika warga lupa password, mereka dapat request PIN reset. 
                    Admin akan generate PIN 6 digit yang harus diberikan ke warga 
                    untuk memverifikasi proses penggantian password.
                  </Text>
                </View>
              </View>
            </Card>

            <View className="mb-4">
              <Text className="text-secondary-900 text-base font-bold mb-1">
                📋 Pending Requests
              </Text>
              <Text className="text-secondary-500 text-xs">
                Request dari warga yang lupa password
              </Text>
            </View>

            {pendingRequests.length === 0 ? (
              <Card className="p-6 border-2 border-dashed border-secondary-200">
                <View className="items-center">
                  <ShieldCheck size={48} color="#10B981" />
                  <Text className="text-secondary-900 font-semibold text-center mt-3">
                    Tidak ada request reset password
                  </Text>
                  <Text className="text-secondary-500 text-sm text-center mt-1">
                    Semua user dapat login dengan normal
                  </Text>
                </View>
              </Card>
            ) : (
              pendingRequests.map((request) => (
                <Card key={request.id} className="p-4 mb-3 border-2 border-orange-200 bg-orange-50">
                  <View className="flex-row justify-between items-start mb-3">
                    <View className="flex-1">
                      <View className="flex-row items-center mb-2">
                        <View className="bg-orange-500 rounded-full w-2 h-2 mr-2" />
                        <Text className="text-base font-bold text-secondary-900">
                          Request Reset Password
                        </Text>
                      </View>
                      <Text className="text-lg font-semibold text-primary mb-1">
                        📧 {request.email}
                      </Text>
                      <Text className="text-secondary-700 text-sm">
                        👤 {request.userName}
                      </Text>
                      <Text className="text-secondary-500 text-xs mt-2">
                        🕐 {new Date(request.requestedAt).toLocaleString('id-ID', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Text>
                    </View>
                    <View className="px-3 py-1 rounded-full bg-orange-500">
                      <Text className="text-xs font-bold text-white">
                        PENDING
                      </Text>
                    </View>
                  </View>

                  <View className="bg-white rounded-lg p-3 mb-3">
                    <Text className="text-secondary-600 text-xs mb-1">
                      💡 Instruksi untuk Admin:
                    </Text>
                    <Text className="text-secondary-800 text-xs leading-5">
                      1. Klik tombol "Generate PIN" di bawah{'\n'}
                      2. Copy PIN 6 digit yang muncul{'\n'}
                      3. Berikan PIN tersebut ke warga melalui WhatsApp/SMS{'\n'}
                      4. Warga gunakan PIN untuk reset password
                    </Text>
                  </View>

                  <Button
                    variant="primary"
                    onPress={() => handleGenerateToken(request)}
                    className="flex-row items-center justify-center bg-primary"
                  >
                    <Key size={18} color="#fff" />
                    <Text className="text-white font-bold ml-2 text-base">
                      Generate PIN Reset
                    </Text>
                  </Button>
                </Card>
              ))
            )}

            {resolvedRequests.length > 0 && (
              <>
                <View className="mb-4 mt-6">
                  <Text className="text-secondary-900 text-base font-bold mb-1">
                    ✅ Resolved Requests
                  </Text>
                  <Text className="text-secondary-500 text-xs">
                    PIN sudah digenerate dan dikirim ke warga
                  </Text>
                </View>

                {resolvedRequests.map((request) => (
                  <Card key={request.id} className="p-4 mb-3 bg-green-50 border border-green-200">
                    <View className="flex-row justify-between items-start mb-2">
                      <View className="flex-1">
                        <Text className="text-base font-semibold text-secondary-900 mb-1">
                          📧 {request.email}
                        </Text>
                        <Text className="text-secondary-600 text-sm">
                          👤 {request.userName}
                        </Text>
                      </View>
                      <CheckCircle size={24} color="#10B981" />
                    </View>
                    
                    <View className="bg-white rounded-lg p-3 mt-2 border border-green-300">
                      <View className="flex-row items-center justify-between">
                        <View className="flex-1">
                          <Text className="text-secondary-600 text-xs mb-1">
                            PIN Reset:
                          </Text>
                          <Text className="text-primary text-2xl font-bold tracking-widest">
                            {request.securityToken}
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={async () => {
                            await Clipboard.setStringAsync(request.securityToken || '');
                            Alert.alert('✅', 'PIN berhasil disalin!');
                          }}
                          className="bg-primary p-2 rounded-lg"
                        >
                          <Copy size={20} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    
                    <Text className="text-secondary-400 text-xs mt-2">
                      🕐 {new Date(request.requestedAt).toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Text>
                  </Card>
                ))}
              </>
            )}
          </View>
        )}

        {/* Complaints Section */}
        {selectedTab === 'complaints' && (
          <View>
            <View className="mb-4">
              <Text className="text-secondary-600 text-sm mb-2">
                💬 User Service & Complaints
              </Text>
            </View>

            {complaints.length === 0 ? (
              <Card className="p-6">
                <View className="items-center">
                  <MessageSquare size={48} color="#10B981" />
                  <Text className="text-secondary-600 text-center mt-2">
                    Tidak ada keluhan atau laporan
                  </Text>
                </View>
              </Card>
            ) : (
              complaints.map((complaint) => (
                <Card key={complaint.id} className="p-4 mb-3">
                  <View className="flex-row justify-between items-start mb-2">
                    <View className="flex-1">
                      <Text className="text-lg font-semibold text-secondary-900">
                        {complaint.subject}
                      </Text>
                      <Text className="text-secondary-600 text-sm mt-1">
                        From: {complaint.userName} ({complaint.userRole})
                      </Text>
                    </View>
                    <View
                      className={`px-3 py-1 rounded-full ${
                        complaint.status === 'open'
                          ? 'bg-red-100'
                          : complaint.status === 'in-progress'
                          ? 'bg-yellow-100'
                          : 'bg-green-100'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          complaint.status === 'open'
                            ? 'text-red-700'
                            : complaint.status === 'in-progress'
                            ? 'text-yellow-700'
                            : 'text-green-700'
                        }`}
                      >
                        {complaint.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <Text className="text-secondary-700 mb-2">
                    {complaint.description}
                  </Text>

                  <Text className="text-secondary-400 text-xs">
                    Category: {complaint.category} • {new Date(complaint.createdAt).toLocaleString('id-ID')}
                  </Text>

                  <View className="flex-row mt-3 gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onPress={() =>
                        Alert.alert('Info', 'Fitur respond complaint akan segera hadir')
                      }
                    >
                      <Text className="text-primary font-semibold">Respond</Text>
                    </Button>
                    <Button
                      variant="primary"
                      className="flex-1"
                      onPress={() =>
                        Alert.alert('Info', 'Complaint marked as resolved')
                      }
                    >
                      <Text className="text-white font-semibold">Resolve</Text>
                    </Button>
                  </View>
                </Card>
              ))
            )}
          </View>
        )}

        {/* Monitoring Section */}
        {selectedTab === 'monitoring' && (
          <View>
            <Card className="p-4 mb-4 bg-white border border-secondary-200">
              <Text className="text-secondary-900 font-bold text-lg mb-2">
                📡 Live Monitoring
              </Text>
              <Text className="text-secondary-900 text-sm mb-4">
                Pantau posisi petugas pengumpul sampah dan status tempat sampah secara real-time.
              </Text>
              
              <View className="flex-row gap-4 mb-2">
                <View className="flex-row items-center">
                  <View className="w-3 h-3 rounded-full bg-red-500 mr-2" />
                  <Text className="text-xs text-secondary-600">Bin Penuh</Text>
                </View>
                <View className="flex-row items-center">
                  <View className="w-3 h-3 rounded-full bg-green-500 mr-2" />
                  <Text className="text-xs text-secondary-600">Bin Normal</Text>
                </View>
                <View className="flex-row items-center">
                  <View className="w-3 h-3 rounded-full bg-blue-500 mr-2" />
                  <Text className="text-xs text-secondary-600">Petugas</Text>
                </View>
              </View>

              <View className="h-[400px] rounded-lg overflow-hidden border border-secondary-200 mt-2">
                 <MapViewWrapper style={{ flex: 1 }}>
                    {/* Render Smart Bins */}
                    {bins.map((bin) => (
                      <Marker
                        key={bin.id}
                        coordinate={bin.location}
                        pinColor={bin.fillLevel >= 90 ? 'red' : bin.fillLevel >= 70 ? 'orange' : 'green'}
                        title={`Tempat Sampah - ${bin.location.address}`}
                        description={`Level: ${bin.fillLevel}% | Status: ${bin.status === 'critical' ? 'CRITICAL' : bin.status === 'high' ? 'TINGGI' : bin.status === 'medium' ? 'SEDANG' : bin.status === 'low' ? 'RENDAH' : 'KOSONG'} | Kapasitas: ${bin.capacity}L`}
                      >
                         <Callout>
                          <View className="p-2 w-48">
                            <Text className="font-bold mb-1 text-base">{bin.location.address}</Text>
                            <Text className={bin.fillLevel >= 90 ? "text-red-500 font-bold text-sm" : bin.fillLevel >= 70 ? "text-orange-500 font-semibold text-sm" : "text-green-500 text-sm"}>
                              Level Isi: {bin.fillLevel}%
                            </Text>
                            <Text className="text-xs text-gray-600 mt-1">Status: {bin.status === 'critical' ? 'CRITICAL - SEGERA KOSONGKAN' : bin.status === 'high' ? 'TINGGI - PERLU PERHATIAN' : bin.status === 'medium' ? 'SEDANG' : bin.status === 'low' ? 'RENDAH' : 'KOSONG'}</Text>
                            <Text className="text-xs text-gray-500 mt-1">Kapasitas: {bin.capacity}L | Baterai: {bin.batteryLevel}%</Text>
                            <Text className="text-xs text-gray-400">Update: {new Date(bin.lastUpdated).toLocaleString('id-ID')}</Text>
                          </View>
                        </Callout>
                      </Marker>
                    ))}

                    {/* Render Collectors */}
                    {MOCK_COLLECTORS.map((collector) => (
                      <Marker
                        key={collector.id}
                        coordinate={{ latitude: collector.lat, longitude: collector.lng }}
                        title={collector.name}
                        description={`Status: ${collector.status}`}
                      >
                        <View className="bg-blue-500 p-2 rounded-full border-2 border-white">
                          <Users size={16} color="white" />
                        </View>
                        <Callout>
                          <View className="p-2 w-40">
                             <Text className="font-bold text-blue-600">{collector.name}</Text>
                             <Text className="text-xs">Status: {collector.status}</Text>
                          </View>
                        </Callout>
                      </Marker>
                    ))}
                 </MapViewWrapper>
              </View>
            </Card>
          </View>
        )}
      </ScrollView>

      {/* Token Generation Modal */}
      <Modal
        visible={showTokenModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTokenModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50 px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-md">
            <View className="items-center mb-4">
              <View className="bg-green-100 p-4 rounded-full mb-3">
                <Key size={40} color="#10B981" />
              </View>
              <Text className="text-xl font-bold text-secondary-900">
                PIN Reset Password
              </Text>
              <Text className="text-secondary-600 text-sm mt-1">
                Berhasil digenerate!
              </Text>
            </View>

            <View className="bg-gradient-to-r from-primary/10 to-primary/5 p-5 rounded-xl mb-4 border-2 border-primary">
              <Text className="text-center text-xs text-secondary-600 mb-2">
                PIN RESET (6 DIGIT)
              </Text>
              <Text className="text-center text-4xl font-bold text-primary tracking-[8px]">
                {generatedToken}
              </Text>
            </View>

            <View className="bg-blue-50 p-4 rounded-lg mb-4 border border-blue-200">
              <Text className="text-blue-900 font-semibold text-sm mb-2">
                📱 Cara Memberikan PIN ke Warga:
              </Text>
              <Text className="text-blue-700 text-xs leading-5">
                1. Copy PIN dengan tombol "Copy PIN" di bawah{'\n'}
                2. Kirim ke: <Text className="font-bold">{selectedRequest?.email}</Text>{'\n'}
                3. Gunakan WhatsApp, SMS, atau Email{'\n'}
                4. Warga akan gunakan PIN ini untuk reset password
              </Text>
            </View>

            <View className="mb-4">
              <Text className="text-secondary-500 text-xs text-center">
                ⏱️ PIN berlaku selama 30 menit
              </Text>
            </View>

            <View className="flex-row gap-2">
              <Button
                variant="outline"
                className="flex-1 flex-row items-center justify-center border-2 border-primary"
                onPress={handleCopyToken}
              >
                <Copy size={18} color="#10B981" />
                <Text className="text-primary font-bold ml-2">Copy PIN</Text>
              </Button>
              <Button
                variant="primary"
                className="flex-1 bg-primary"
                onPress={handleConfirmToken}
              >
                <Text className="text-white font-bold">Selesai ✓</Text>
              </Button>
            </View>

            <TouchableOpacity
              onPress={() => setShowTokenModal(false)}
              className="mt-4 py-2"
            >
              <Text className="text-center text-secondary-600 font-medium">Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* User Switcher Modal */}
      <UserSwitcher
        visible={showUserSwitcher}
        onClose={closeUserSwitcher}
      />
    </SafeAreaView>
  );
}
