import React, { useState, useEffect } from 'react';
// Data dummy pickup request (untuk demo tab Pickup)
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
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, CheckCircle, MapPin, Clock, AlertCircle } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Button, Card } from '@/components';
// ...existing code...
import { useBinStore } from '@/stores/binStore';
import { useAuthStore } from '@/stores/authStore';
import { Task, PhotoVerification } from '@/types';

import { useTaskStore } from '@/stores/taskStore';
export default function PickupScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const taskId = params.taskId as string | undefined;

  const tasks = useTaskStore((state) => state.tasks);
  const pickupRequests = useTaskStore((state) => state.pickupRequests);
  const updateTask = useTaskStore((state) => state.updateTask);
  const updatePickupRequest = useTaskStore((state) => state.updatePickupRequest);
  const emptyBin = useBinStore((state) => state.emptyBin);
  const addBingoPoints = useAuthStore((state) => state.addBingoPoints);

  const [task, setTask] = useState<Task | null>(null);
  const [beforePhoto, setBeforePhoto] = useState<string | null>(null);
  const [afterPhoto, setAfterPhoto] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Inject data dummy ke store jika kosong (hanya untuk demo/development)
  const addPickupRequest = useTaskStore((state) => state.addPickupRequest);
  useEffect(() => {
    if (pickupRequests.length === 0) {
      dummyPickupRequests.forEach((p) => addPickupRequest(p));
    }
  }, []);

  // Handler untuk Ambil Pickup: assign ke collector dan buat task baru di dashboard
  const addTask = useTaskStore((state) => state.addTask);
  const assignPickupToCollector = useTaskStore((state) => state.assignPickupToCollector);
  const user = useAuthStore((state) => state.user);

  const handleAmbilPickup = (req) => {
    if (!user) return;
    
    Alert.alert(
      '🚛 Konfirmasi Ambil Pickup',
      `Anda akan mengambil pickup dari ${req.userName}?\n\nJenis: ${req.wasteType} (${req.estimatedWeight} kg)\nAlamat: ${req.address}`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Ya, Ambil',
          style: 'default',
          onPress: () => {
            // Assign pickup ke collector
            assignPickupToCollector(req.id, user.id, user.name);
            
            // Buat task baru jika belum ada
            const existingTask = tasks.find((t) => t.pickupRequest && t.pickupRequest.id === req.id);
            if (!existingTask) {
              const newTask = {
                id: `task-${req.id}`,
                type: 'pickup-request' as const,
                location: req.location,
                address: req.address,
                description: `Pickup sampah ${req.wasteType} dari ${req.userName}`,
                priority: req.priority,
                status: 'new' as const,
                createdAt: new Date(),
                pickupRequest: { ...req, status: 'assigned' as const, collectorId: user.id, collectorName: user.name },
                smartBin: undefined,
                photoVerification: undefined,
                binId: undefined,
              };
              addTask(newTask);
            }
            
            Alert.alert(
              '✅ Pickup Diambil!',
              'Pickup berhasil ditugaskan kepada Anda. Menuju ke rute...',
              [
                {
                  text: 'Mulai Navigasi',
                  style: 'default',
                  onPress: () => {
                    // Navigasi langsung ke Route tab seperti dapat orderan GoJek
                    router.push('/(tabs-collector)/route');
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  // Jika tidak ada taskId, tampilkan daftar pickup request dari warga
  if (!taskId) {
    return (
      <SafeAreaView className="flex-1 bg-secondary-50">
        <View className="bg-primary px-6 py-4">
          <Text className="text-white text-2xl font-bold">Daftar Pickup Request</Text>
          <Text className="text-white/80 text-sm mt-1">Permintaan pickup dari warga yang belum diambil</Text>
        </View>
        <ScrollView className="flex-1 px-6 py-4">
          {pickupRequests && pickupRequests.length > 0 ? (
            pickupRequests.filter((req) => req.status === 'pending' || req.status === 'assigned').length > 0 ? (
              pickupRequests.filter((req) => req.status === 'pending' || req.status === 'assigned').map((req) => (
                <Card key={req.id} className="mb-4 p-0 overflow-hidden">
                  <View className="bg-gradient-to-r from-primary to-primary-600 p-4">
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="text-white font-bold text-xl">{req.userName}</Text>
                        <Text className="text-white/80 text-sm mt-1">
                          {new Date(req.createdAt).toLocaleString('id-ID')}
                        </Text>
                      </View>
                      <View className="bg-white/20 px-3 py-1 rounded-full">
                        <Text className="text-white font-semibold text-xs">
                          {req.priority === 'high' ? 'PRIORITAS' : 'NORMAL'}
                        </Text>
                      </View>
                    </View>
                  </View>
                  
                  <View className="p-4">
                    {/* Alamat */}
                    <View className="flex-row items-start mb-3">
                      <MapPin size={16} color="#10B981" className="mr-2 mt-1" />
                      <View className="flex-1">
                        <Text className="text-secondary-500 text-xs font-semibold mb-1">ALAMAT PENJEMPUTAN</Text>
                        <Text className="text-secondary-800 font-medium">{req.address}</Text>
                      </View>
                    </View>
                    
                    {/* Detail Sampah */}
                    <View className="flex-row items-center mb-3">
                      <View className="flex-1 flex-row items-center">
                        <View className="bg-green-100 p-2 rounded-lg mr-3">
                          <Text className="text-lg">
                            {req.wasteType === 'organic' ? '🌱' : 
                             req.wasteType === 'anorganic' ? '🐜' :
                             req.wasteType === 'recyclable' ? '♻️' :
                             req.wasteType === 'hazardous' ? '⚠️' :
                             req.wasteType === 'electronic' ? '📱' :
                             req.wasteType === 'textile' ? '👕' : '🗑️'}
                          </Text>
                        </View>
                        <View>
                          <Text className="text-secondary-500 text-xs font-semibold">JENIS SAMPAH</Text>
                          <Text className="text-secondary-800 font-bold capitalize">{req.wasteType}</Text>
                          <Text className="text-primary font-bold">{req.estimatedWeight} kg</Text>
                        </View>
                      </View>
                    </View>
                    
                    {/* Foto Kondisi Sampah */}
                    {req.photoUri && (
                      <View className="mb-4">
                        <Text className="text-secondary-500 text-xs font-semibold mb-2">FOTO KONDISI SAMPAH</Text>
                        <View className="relative">
                          <Image
                            source={{ uri: req.photoUri }}
                            className="w-full h-48 rounded-xl"
                            resizeMode="cover"
                          />
                          <View className="absolute top-3 right-3 bg-green-500/90 px-2 py-1 rounded-full flex-row items-center">
                            <Camera size={12} color="#fff" />
                            <Text className="text-white text-xs font-bold ml-1">Foto Warga</Text>
                          </View>
                        </View>
                      </View>
                    )}
                    
                    {/* Status */}
                    <View className="flex-row items-center justify-between mb-4">
                      <View className={`px-3 py-1 rounded-full ${
                        req.status === 'pending' ? 'bg-yellow-100' : 
                        req.status === 'assigned' ? 'bg-blue-100' : 'bg-green-100'
                      }`}>
                        <Text className={`text-xs font-bold ${
                          req.status === 'pending' ? 'text-yellow-700' : 
                          req.status === 'assigned' ? 'text-blue-700' : 'text-green-700'
                        }`}>
                          {req.status === 'pending' ? '⏳ MENUNGGU' : 
                           req.status === 'assigned' ? '👤 DITUGASKAN' : '✅ SELESAI'}
                        </Text>
                      </View>
                    </View>
                    
                    {req.status === 'pending' && (
                      <Button
                        variant="primary"
                        onPress={() => handleAmbilPickup(req)}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-600"
                      >
                        <View className="flex-row items-center justify-center">
                          <CheckCircle size={18} color="#fff" />
                          <Text className="text-white font-bold ml-2">🚛 Ambil Pickup</Text>
                        </View>
                      </Button>
                    )}
                    
                    {req.status === 'assigned' && req.collectorId === user?.id && (
                      <View className="space-y-2">
                        <View className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                          <Text className="text-blue-800 text-sm font-semibold">
                            ✅ Sudah Anda ambil! Silakan menuju lokasi untuk pickup.
                          </Text>
                        </View>
                        <Button
                          variant="secondary"
                          onPress={() => router.push('/(tabs-collector)/route')}
                          className="w-full"
                        >
                          <View className="flex-row items-center justify-center">
                            <MapPin size={18} color="#059669" />
                            <Text className="text-primary font-bold ml-2">📍 Buka Rute</Text>
                          </View>
                        </Button>
                      </View>
                    )}
                  </View>
                </Card>
              ))
            ) : (
              <View className="items-center mt-12">
                <Text className="text-secondary-500">Belum ada permintaan pickup baru.</Text>
              </View>
            )
          ) : (
            <View className="items-center mt-12">
              <Text className="text-secondary-500">Belum ada permintaan pickup.</Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // useEffect untuk mengecek apakah taskId valid
  useEffect(() => {
    if (!taskId) {
      Alert.alert('Error', 'ID tugas tidak ditemukan', [
        { text: 'OK', onPress: () => router.back() }
      ]);
      return;
    }

    const foundTask = tasks.find((t) => t.id === taskId);
    if (foundTask) {
      setTask(foundTask);
    }
    setIsLoading(false);
  }, [taskId, tasks]);

  // Function untuk mengambil foto
  const takePhoto = async (type: 'before' | 'after') => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Izin Kamera Diperlukan',
          'Aplikasi memerlukan akses kamera untuk mengambil foto verifikasi.',
          [
            { text: 'Batal', style: 'cancel' },
            {
              text: 'Buka Pengaturan',
              onPress: () => {
                // In a real app, you'd open device settings
                Alert.alert('Info', 'Silakan aktifkan izin kamera di pengaturan perangkat');
              },
            },
          ]
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const photoUri = result.assets[0].uri;
        
        if (type === 'before') {
          setBeforePhoto(photoUri);
        } else {
          setAfterPhoto(photoUri);
        }

        // Update task with photo
        const photoVerification: PhotoVerification = {
          beforePhoto: type === 'before' ? photoUri : beforePhoto || undefined,
          afterPhoto: type === 'after' ? photoUri : afterPhoto || undefined,
          timestamp: new Date(),
        };

        updateTask(taskId, { photoVerification });
        
        Alert.alert('Berhasil', `Foto ${type === 'before' ? 'sebelum' : 'sesudah'} berhasil diambil!`);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Gagal mengambil foto. Silakan coba lagi.');
    }
  };

  const handlePickFromGallery = async (type: 'before' | 'after') => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const photoUri = result.assets[0].uri;
        
        if (type === 'before') {
          setBeforePhoto(photoUri);
        } else {
          setAfterPhoto(photoUri);
        }

        const photoVerification: PhotoVerification = {
          beforePhoto: type === 'before' ? photoUri : beforePhoto || undefined,
          afterPhoto: type === 'after' ? photoUri : afterPhoto || undefined,
          timestamp: new Date(),
        };

        updateTask(taskId, { photoVerification });
      }
    } catch (error) {
      console.error('Error picking photo:', error);
      Alert.alert('Error', 'Gagal memilih foto. Silakan coba lagi.');
    }
  };

  const handleCompleteTask = async () => {
    if (!beforePhoto || !afterPhoto) {
      Alert.alert(
        'Foto Belum Lengkap',
        'Anda harus mengambil foto SEBELUM dan SESUDAH sebelum menyelesaikan tugas.'
      );
      return;
    }

    Alert.alert(
      'Konfirmasi',
      'Apakah sampah sudah diambil dan tempat sampah sudah kosong?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Ya, Sudah Diambil',
          style: 'default',
          onPress: async () => {
            setIsCompleting(true);
            
            try {
              // Update task status to completed
              updateTask(taskId, { 
                status: 'completed',
                photoVerification: {
                  beforePhoto,
                  afterPhoto,
                  timestamp: new Date(),
                }
              });

              // If this is a smart bin task, reset the bin level
              if (task?.binId) {
                emptyBin(task.binId);
              }

              // If this is a pickup request, update it and award points
              if (task?.pickupRequest) {
                const pointsAwarded = 10;
                updatePickupRequest(task.pickupRequest.id, { 
                  status: 'completed',
                  completedAt: new Date(),
                  photoVerification: {
                    beforePhoto,
                    afterPhoto,
                    timestamp: new Date(),
                  },
                  bingoPointsAwarded: pointsAwarded,
                });

                // Award BingoPoints to the user who requested pickup
                // Note: In real app, you'd fetch user and update their points
                // For now, we'll just show a message
              }

              setIsCompleting(false);

              Alert.alert(
                'Berhasil! 🎉',
                'Tugas telah diselesaikan. Bin telah dikosongkan dan status telah diupdate.',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      router.back();
                    },
                  },
                ]
              );
            } catch (error) {
              console.error('Error completing task:', error);
              setIsCompleting(false);
              Alert.alert('Error', 'Gagal menyelesaikan tugas. Silakan coba lagi.');
            }
          },
        },
      ]
    );
  };

  if (isLoading || !task) {
    return (
      <SafeAreaView className="flex-1 bg-secondary-50 justify-center items-center">
        <ActivityIndicator size="large" color="#10B981" />
        <Text className="text-secondary-600 mt-4">Memuat data tugas...</Text>
      </SafeAreaView>
    );
  }

  const canComplete = beforePhoto && afterPhoto;

  return (
    <SafeAreaView className="flex-1 bg-secondary-50">
      {/* Header */}
      <View className="bg-primary px-6 py-4">
        <Text className="text-white text-2xl font-bold">Verifikasi Pickup</Text>
        <Text className="text-white/80 text-sm mt-1">
          Ambil foto sebelum dan sesudah
        </Text>
      </View>

      <ScrollView className="flex-1 px-6 py-4">
        {/* Task Info */}
        <Card className="p-4 mb-4">
          <View className="flex-row items-center mb-2">
            <MapPin size={20} color="#10B981" />
            <Text className="text-lg font-semibold text-secondary-900 ml-2">
              {task.address}
            </Text>
          </View>
          <Text className="text-secondary-600 mb-2">{task.description}</Text>
          <View className="flex-row items-center">
            <Clock size={16} color="#6B7280" />
            <Text className="text-secondary-500 text-sm ml-1">
              {new Date(task.createdAt).toLocaleString('id-ID')}
            </Text>
          </View>
        </Card>

        {/* Instructions */}
        <View className="mb-4">
          <View className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <View className="flex-row items-start">
              <AlertCircle size={20} color="#3B82F6" />
              <View className="flex-1 ml-3">
                <Text className="text-blue-900 font-semibold mb-1">
                  Petunjuk Verifikasi
                </Text>
                <Text className="text-blue-700 text-sm">
                  1. Ambil foto SEBELUM mengambil sampah{'\n'}
                  2. Ambil foto SESUDAH sampah diambil{'\n'}
                  3. Pastikan foto jelas dan menunjukkan kondisi sebenarnya
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Before Photo Section */}
        <View className="mb-4">
          <Text className="text-secondary-900 font-semibold text-lg mb-3">
            📸 Foto Sebelum Diambil
          </Text>
          
          {beforePhoto ? (
            <View>
              <Image
                source={{ uri: beforePhoto }}
                className="w-full h-64 rounded-lg mb-3"
                resizeMode="cover"
              />
              <View className="flex-row gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onPress={() => handleTakePhoto('before')}
                >
                  <Text className="text-primary font-semibold">Ambil Ulang</Text>
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onPress={() => handlePickFromGallery('before')}
                >
                  <Text className="text-primary font-semibold">Pilih dari Galeri</Text>
                </Button>
              </View>
            </View>
          ) : (
            <View className="border-2 border-dashed border-secondary-300 rounded-lg p-6 items-center">
              <Camera size={48} color="#9CA3AF" />
              <Text className="text-secondary-600 mt-2 text-center">
                Belum ada foto
              </Text>
              <View className="flex-row gap-2 mt-4">
                <Button
                  variant="primary"
                  onPress={() => handleTakePhoto('before')}
                  className="flex-row items-center"
                >
                  <Camera size={16} color="#fff" />
                  <Text className="text-white font-semibold ml-2">Ambil Foto</Text>
                </Button>
                <Button
                  variant="outline"
                  onPress={() => handlePickFromGallery('before')}
                >
                  <Text className="text-primary font-semibold">Galeri</Text>
                </Button>
              </View>
            </View>
          )}
        </View>

        {/* After Photo Section */}
        <View className="mb-4">
          <Text className="text-secondary-900 font-semibold text-lg mb-3">
            📸 Foto Sesudah Diambil
          </Text>
          
          {afterPhoto ? (
            <View>
              <Image
                source={{ uri: afterPhoto }}
                className="w-full h-64 rounded-lg mb-3"
                resizeMode="cover"
              />
              <View className="flex-row gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onPress={() => handleTakePhoto('after')}
                >
                  <Text className="text-primary font-semibold">Ambil Ulang</Text>
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onPress={() => handlePickFromGallery('after')}
                >
                  <Text className="text-primary font-semibold">Pilih dari Galeri</Text>
                </Button>
              </View>
            </View>
          ) : (
            <View className="border-2 border-dashed border-secondary-300 rounded-lg p-6 items-center">
              <Camera size={48} color="#9CA3AF" />
              <Text className="text-secondary-600 mt-2 text-center">
                Belum ada foto
              </Text>
              <View className="flex-row gap-2 mt-4">
                <Button
                  variant="primary"
                  onPress={() => handleTakePhoto('after')}
                  className="flex-row items-center"
                >
                  <Camera size={16} color="#fff" />
                  <Text className="text-white font-semibold ml-2">Ambil Foto</Text>
                </Button>
                <Button
                  variant="outline"
                  onPress={() => handlePickFromGallery('after')}
                >
                  <Text className="text-primary font-semibold">Galeri</Text>
                </Button>
              </View>
            </View>
          )}
        </View>

        {/* Complete Button */}
        <Button
          variant={canComplete ? 'primary' : 'outline'}
          onPress={handleCompleteTask}
          disabled={!canComplete || isCompleting}
          className="mb-8"
        >
          {isCompleting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <View className="flex-row items-center justify-center">
              <CheckCircle size={20} color={canComplete ? '#fff' : '#9CA3AF'} />
              <Text
                className={`font-bold ml-2 ${
                  canComplete ? 'text-white' : 'text-secondary-400'
                }`}
              >
                Sampah Sudah Diambil
              </Text>
            </View>
          )}
        </Button>

        {!canComplete && (
          <View className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <View className="flex-row items-center">
              <AlertCircle size={20} color="#F59E0B" />
              <Text className="text-yellow-800 ml-2 flex-1">
                Lengkapi kedua foto untuk menyelesaikan tugas
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
