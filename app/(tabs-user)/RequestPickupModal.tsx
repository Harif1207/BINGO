import React, { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import {
  triggerLightImpact,
  triggerMediumImpact,
  triggerSuccessNotification,
  triggerWarningNotification,
} from '@/utils/hapticsSafe';
import { X, Camera, MapPin, Weight, WifiOff, Trash2, CheckCircle } from 'lucide-react-native';
import { Button, Input, Card } from '@/components';
import { launchCameraAsync, launchImageLibraryAsync } from '@/utils/imagePickerHelpers';
import { useAuthStore } from '@/stores/authStore';
import { useNetworkStore } from '@/stores/networkStore';
import { useTaskStore } from '@/stores/taskStore';
import { WasteType, WasteCategory, PickupRequest } from '@/types';
import { useLanguageStore } from '@/stores/languageStore';
import { LANGUAGE_STRINGS } from '@/constants/languageStrings';

interface RequestPickupModalProps {
  visible: boolean;
  onClose?: () => void;
}

// Waste types with multiple categories
// Complete waste types - 7 categories
const wasteTypesLabels = {
  en: [
    { type: 'organic', label: 'Organic', icon: '🌱' },
    { type: 'anorganic', label: 'Anorganic', icon: '🐜' },
    { type: 'hazardous', label: 'B3', icon: '⚠️' },
    { type: 'recyclable', label: 'Recycle', icon: '♻️' },
    { type: 'textile', label: 'Textile', icon: '👕' },
    { type: 'electronic', label: 'Electronics', icon: '📱' },
    { type: 'general', label: 'General', icon: '🗑️' },
  ],
  id: [
    { type: 'organic', label: 'Organik', icon: '🌱' },
    { type: 'anorganic', label: 'Anorganik', icon: '🐜' },
    { type: 'hazardous', label: 'B3', icon: '⚠️' },
    { type: 'recyclable', label: 'Recycle', icon: '♻️' },
    { type: 'textile', label: 'Tekstil', icon: '👕' },
    { type: 'electronic', label: 'Elektronik', icon: '📱' },
    { type: 'general', label: 'General', icon: '🗑️' },
  ],
  zh: [
    { type: 'organic', label: '有机垃圾', icon: '🌱' },
    { type: 'anorganic', label: '无机垃圾', icon: '🐜' },
    { type: 'hazardous', label: 'B3', icon: '⚠️' },
    { type: 'recyclable', label: '可回收', icon: '♻️' },
    { type: 'textile', label: '纺织品', icon: '👕' },
    { type: 'electronic', label: '电子垃圾', icon: '📱' },
    { type: 'general', label: '一般垃圾', icon: '🗑️' },
  ],
};

export default function RequestPickupModal({
  visible,
  onClose = () => {},
}: RequestPickupModalProps) {
  const router = useRouter();
  const lang = useLanguageStore((s) => s.language);
  const STR = LANGUAGE_STRINGS[lang];
  const wasteTypes = wasteTypesLabels[lang];
  const user = useAuthStore((state) => state.user);
  const loadUser = useAuthStore((state) => state.loadUser);
  const { isConnected, addToQueue } = useNetworkStore();
  const addPickupRequest = useTaskStore((state) => state.addPickupRequest);
  const addTask = useTaskStore((state) => state.addTask);

  // State
  const [selectedType, setSelectedType] = useState<WasteType>('organic');
  const [weight, setWeight] = useState('');
  const [address, setAddress] = useState('');
  const [photoUri, setPhotoUri] = useState<string>();
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!user) {
      loadUser();
    }
  }, [visible, user, loadUser]);

  const handleTakePhoto = async () => {
    try {
      await triggerLightImpact();
      
      console.log('📷 [Camera] Starting camera with helper...');
      
      // First check camera permission
      const cameraPermission = await ImagePicker.getCameraPermissionsAsync();
      console.log('📷 [Camera] Current camera permission:', cameraPermission.status);
      
      let finalCameraPermission = cameraPermission;
      
      if (cameraPermission.status !== 'granted') {
        console.log('📷 [Camera] Requesting camera permission...');
        finalCameraPermission = await ImagePicker.requestCameraPermissionsAsync();
        console.log('📷 [Camera] Camera permission result:', finalCameraPermission.status);
      }
      
      if (finalCameraPermission.status !== 'granted') {
        Alert.alert(
          'Izin Kamera Diperlukan',
          'Aplikasi memerlukan akses kamera untuk mengambil foto sampah.',
          [{ text: 'OK' }]
        );
        return;
      }

      const result = await launchCameraAsync();
      
      if (result && !result.canceled && result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;
        if (imageUri) {
          console.log('✅ [Camera] Photo captured successfully:', imageUri);
          setPhotoUri(imageUri);
          await triggerSuccessNotification();
          Alert.alert(
            'Berhasil! 📸',
            'Foto berhasil diambil.',
            [{ text: 'OK' }]
          );
        }
      }
    } catch (error: any) {
      console.log('❌ [Camera] Error:', error.message);
      Alert.alert(
        'Error Kamera', 
        'Gagal mengakses kamera. Silakan coba lagi.',
        [{ text: 'OK' }]
      );
    }
  };

  const handlePickImage = async () => {
    try {
      await triggerLightImpact();
      
      console.log('�️ [Gallery] Starting gallery permission flow...');
      
      // First check current permission status
      const currentPermission = await ImagePicker.getMediaLibraryPermissionsAsync();
      console.log('🖼️ [Gallery] Current permission status:', currentPermission.status);
      
      let finalPermission = currentPermission;
      
      // If not granted, request permission
      if (currentPermission.status !== 'granted') {
        console.log('🖼️ [Gallery] Requesting media library permission...');
        finalPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        console.log('🖼️ [Gallery] Permission request result:', finalPermission.status);
      }
      
      if (finalPermission.status !== 'granted') {
        console.log('❌ [Gallery] Permission denied');
        Alert.alert(
          'Izin Galeri Diperlukan',
          'Aplikasi memerlukan akses galeri untuk memilih foto bukti sampah. Silakan buka Pengaturan > Aplikasi > BinGo! > Izin untuk mengaktifkan akses galeri.',
          [
            { text: 'Buka Pengaturan', onPress: () => {
              console.log('User requested to open settings');
            }},
            { text: 'Batal', style: 'cancel' }
          ]
        );
        return;
      }

      console.log('🖼️ [Gallery] Permission granted, launching gallery...');
      
      const result = await launchImageLibraryAsync();

      console.log('🖼️ [Gallery] Gallery result:', {
        canceled: result.canceled,
        assetsCount: result.assets?.length,
        hasUri: result.assets?.[0]?.uri ? 'yes' : 'no'
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const imageUri = result.assets[0].uri;
        if (imageUri) {
          console.log('✅ [Gallery] Image selected successfully');
          setPhotoUri(imageUri);
          await triggerSuccessNotification();
          Alert.alert(
            'Berhasil!',
            'Foto berhasil dipilih. Anda dapat melanjutkan proses penjemputan.',
            [{ text: 'OK' }]
          );
        } else {
          throw new Error('No image URI returned from gallery');
        }
      } else {
        console.log('ℹ️ [Gallery] User cancelled image selection');
      }
    } catch (error: any) {
      console.log('❌ [Gallery] Error occurred:', error?.message || 'Unknown error');
      
      Alert.alert(
        'Error',
        'Gagal mengakses galeri atau kamera. Silakan coba lagi.',
        [
          { text: 'Coba Lagi', onPress: () => {
            setTimeout(() => handlePickImage(), 500);
          }},
          { text: 'Batal', style: 'cancel' }
        ]
      );
    }
  };

  const handleSubmit = async () => {
    await triggerMediumImpact();
    
    // Validation
    if (!address.trim()) {
      Alert.alert('Error', 'Masukkan alamat penjemputan');
      return;
    }

    if (!weight.trim() || parseFloat(weight) <= 0) {
      Alert.alert('Error', 'Masukkan berat yang valid (contoh: 5)');
      return;
    }

    if (!photoUri) {
      Alert.alert(
        'Foto Diperlukan',
        'Anda harus mengambil foto kondisi tempat sampah sebelum melanjutkan.',
        [{ text: 'OK' }]
      );
      return;
    }

    if (!user || !user.id) {
      Alert.alert('Error', 'Data pengguna tidak tersedia. Coba login ulang.');
      return;
    }

    const request: PickupRequest = {
      id: `req-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      address: address.trim(),
      wasteType: selectedType,
      estimatedWeight: parseFloat(weight),
      photoUri,
      status: 'pending',
      createdAt: new Date(),
      priority: 'medium',
    };

    // Check if offline
    if (!isConnected) {
      await addToQueue({
        type: 'pickup-request',
        data: request,
      });
      
      await triggerWarningNotification();
      Alert.alert(
        '📡 Offline Mode',
        'Tidak ada koneksi internet. Permintaan Anda telah disimpan dan akan otomatis terkirim saat online.',
        [{ text: 'OK', onPress: handleClose }]
      );
      return;
    }

    setIsSearching(true);

    // Simulate finding collector (2 seconds delay)
    setTimeout(async () => {
      addPickupRequest(request);

      // Create a task for collectors
      addTask({
        id: `task-${Date.now()}`,
        type: 'pickup-request',
        address: request.address,
        description: `Pickup request: ${weight}kg of ${selectedType} waste`,
        priority: request.priority,
        status: 'new',
        createdAt: new Date(),
        pickupRequest: request,
      });

      setIsSearching(false);
      await triggerSuccessNotification();
      Alert.alert(
        'Berhasil!',
        'Permintaan penjemputan Anda telah dikirim. Petugas akan segera ditugaskan.',
        [{ text: 'OK', onPress: handleClose }]
      );
    }, 2000);
  };

  const handleClose = () => {
    setSelectedType('organic');
    setWeight('');
    setAddress('');
    setPhotoUri(undefined);
    setIsSearching(false);
    
    if (typeof onClose === 'function') {
      onClose();
    }
    
    if (router && typeof router.replace === 'function') {
      router.replace('/(tabs-user)/home');
    }
  };

  // Form validation as boolean variable
  const isFormValid = !!selectedType && !!weight.trim() && !!address.trim() && !!photoUri;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="flex-1 bg-black/60 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[90%] overflow-hidden">
            {/* Glassmorphism Header with Gradient */}
            <LinearGradient
              colors={['#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              className="px-6 py-6"
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <View className="flex-row items-center">
                    <Trash2 size={24} color="#fff" />
                    <Text className="text-white text-xl font-bold ml-2">
                      {STR.requestPickup}
                    </Text>
                  </View>
                  <Text className="text-white/80 text-sm mt-1">
                    Isi data untuk penjemputan sampah
                  </Text>
                  {!isConnected && (
                    <View className="flex-row items-center mt-2 bg-red-500/90 px-3 py-1 rounded-full self-start">
                      <WifiOff size={12} color="#fff" />
                      <Text className="text-white text-xs ml-1 font-semibold">Mode Offline</Text>
                    </View>
                  )}
                </View>
                <TouchableOpacity 
                  onPress={handleClose}
                  className="bg-white/20 p-2 rounded-full"
                  activeOpacity={0.7}
                >
                  <X size={24} color="#fff" />
                </TouchableOpacity>
              </View>
            </LinearGradient>

            <ScrollView className="px-6 pt-4" showsVerticalScrollIndicator={false}>
              {/* Kategori Sampah */}
              <View className="mb-6">
                <Text className="text-secondary-700 font-bold text-lg mb-4">
                  Kategori Sampah
                </Text>
                {/* First row - 4 categories */}
                <View className="flex-row gap-2 mb-3">
                  {wasteTypes.slice(0, 4).map((item) => (
                    <TouchableOpacity
                      key={item.type}
                      className={`flex-1 py-3 px-2 rounded-xl border-2 ${
                        selectedType === item.type
                          ? 'bg-green-50 border-green-400'
                          : 'bg-white border-secondary-200'
                      }`}
                      onPress={() => setSelectedType(item.type as WasteType)}
                      activeOpacity={0.7}
                    >
                      <View className="items-center">
                        <Text className="text-xl mb-1">{item.icon}</Text>
                        <Text
                          className={
                            selectedType === item.type
                              ? "font-bold text-green-700 text-xs text-center"
                              : "text-secondary-600 text-xs text-center font-medium"
                          }
                          numberOfLines={2}
                        >
                          {item.label}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
                {/* Second row - 3 categories */}
                <View className="flex-row gap-2">
                  {wasteTypes.slice(4).map((item) => (
                    <TouchableOpacity
                      key={item.type}
                      className={`flex-1 py-3 px-2 rounded-xl border-2 ${
                        selectedType === item.type
                          ? 'bg-green-50 border-green-400'
                          : 'bg-white border-secondary-200'
                      }`}
                      onPress={() => setSelectedType(item.type as WasteType)}
                      activeOpacity={0.7}
                    >
                      <View className="items-center">
                        <Text className="text-xl mb-1">{item.icon}</Text>
                        <Text
                          className={
                            selectedType === item.type
                              ? "font-bold text-green-700 text-xs text-center"
                              : "text-secondary-600 text-xs text-center font-medium"
                          }
                          numberOfLines={2}
                        >
                          {item.label}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Photo Section */}
              <View className="mb-4">
                <View className="flex-row items-center justify-between mb-3">
                  <Text className="text-secondary-700 font-bold text-base">
                    📸 Foto Kondisi Tempat Sampah
                  </Text>
                  <View className="bg-red-500 px-3 py-1 rounded-full">
                    <Text className="text-white text-xs font-bold">WAJIB</Text>
                  </View>
                </View>
                
                {photoUri ? (
                  <View>
                    <View className="relative">
                      <Image
                        source={{ uri: photoUri }}
                        className="w-full h-52 rounded-2xl"
                        resizeMode="cover"
                      />
                      <TouchableOpacity 
                        onPress={() => setPhotoUri(undefined)}
                        className="absolute top-3 right-3 bg-red-500 p-2 rounded-full"
                        activeOpacity={0.8}
                      >
                        <X size={18} color="#fff" />
                      </TouchableOpacity>
                      <View className="absolute bottom-3 left-3 bg-green-500/90 px-3 py-1 rounded-full flex-row items-center">
                        <CheckCircle size={14} color="#fff" />
                        <Text className="text-white text-xs font-bold ml-1">Foto Terlampir</Text>
                      </View>
                    </View>
                    <View className="flex-row gap-3 mt-3">
                      <TouchableOpacity 
                        onPress={handleTakePhoto}
                        className="flex-1 bg-primary py-3 rounded-xl flex-row items-center justify-center"
                        activeOpacity={0.8}
                      >
                        <Camera size={18} color="#fff" />
                        <Text className="text-white font-semibold ml-2">Ambil Ulang</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <View className="border-2 border-dashed border-red-300 bg-red-50/50 rounded-2xl p-8">
                    <View className="items-center">
                      <View className="bg-red-100 p-4 rounded-full mb-3">
                        <Camera size={40} color="#EF4444" />
                      </View>
                      <Text className="text-red-700 font-bold text-base text-center">
                        Foto Diperlukan
                      </Text>
                      <Text className="text-red-500 text-sm mt-2 text-center">
                        Ambil foto kondisi tempat sampah yang akan dijemput untuk dokumentasi
                      </Text>
                    </View>
                    <View className="flex-row gap-3 mt-4">
                      <TouchableOpacity 
                        onPress={handleTakePhoto}
                        className="flex-1 bg-primary py-3 rounded-xl flex-row items-center justify-center"
                        activeOpacity={0.8}
                      >
                        <Camera size={18} color="#fff" />
                        <Text className="text-white font-semibold ml-2">Kamera</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        onPress={handlePickImage}
                        className="flex-1 border-2 border-primary py-3 rounded-xl flex-row items-center justify-center bg-white"
                        activeOpacity={0.8}
                      >
                        <Text className="text-primary font-bold">🖼️</Text>
                        <Text className="text-primary font-semibold ml-2">Galeri</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>

              {/* Address Input */}
              <View className="mb-4">
                <Text className="text-secondary-700 font-semibold mb-2">
                  📍 Alamat Penjemputan
                </Text>
                <Input
                  placeholder="Masukkan alamat lengkap"
                  value={address}
                  onChangeText={setAddress}
                  multiline
                  numberOfLines={2}
                  className="bg-white"
                />
              </View>

              {/* Weight Input */}
              <View className="mb-4">
                <Text className="text-secondary-700 font-semibold mb-2">
                  ⚖️ Perkiraan Berat (kg)
                </Text>
                <Input
                  placeholder="Contoh: 5"
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                  className="bg-white"
                />
              </View>
            </ScrollView>

            {/* Enhanced Footer */}
            <View className="p-6 border-t-2 border-secondary-100 bg-gray-50">
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!isFormValid || isSearching}
                activeOpacity={0.8}
                className={
                  !isFormValid || isSearching
                    ? "py-4 rounded-xl flex-row items-center justify-center bg-gray-300"
                    : "py-4 rounded-xl flex-row items-center justify-center bg-primary"
                }
              >
                {isSearching && (
                  <>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text className="text-white font-bold ml-2">
                      Mencari Petugas...
                    </Text>
                  </>
                )}
                {!isSearching && (
                  <>
                    <Trash2 size={20} color="#fff" />
                    <Text className="text-white font-bold text-base ml-2">
                      Kirim Permintaan Penjemputan
                    </Text>
                  </>
                )}
              </TouchableOpacity>
              
              {!isFormValid && (
                <View className="mt-3 bg-red-50 p-3 rounded-lg">
                  <View className="space-y-1">
                    {!photoUri && (
                      <Text className="text-red-600 text-xs text-center font-semibold">
                        ⚠️ Foto kondisi tempat sampah wajib dilampirkan
                      </Text>
                    )}
                    {!address.trim() && (
                      <Text className="text-red-600 text-xs text-center font-semibold">
                        ⚠️ Alamat harus diisi
                      </Text>
                    )}
                    {!weight.trim() && (
                      <Text className="text-red-600 text-xs text-center font-semibold">
                        ⚠️ Berat sampah harus diisi
                      </Text>
                    )}
                  </View>
                </View>
              )}
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
