import * as ImagePicker from 'expo-image-picker';
import { Alert, Platform } from 'react-native';

/**
 * Helper function to check and request camera permissions
 * with better error handling and fallbacks
 */
export const checkCameraPermission = async (): Promise<boolean> => {
  try {
    console.log('📷 [Permission] Checking camera permission...');
    
    // Check current permission status
    const currentPermission = await ImagePicker.getCameraPermissionsAsync();
    console.log('📷 [Permission] Current status:', currentPermission.status);
    
    if (currentPermission.status === 'granted') {
      console.log('📷 [Permission] Camera permission already granted');
      return true;
    }
    
    // Request permission if not granted
    console.log('📷 [Permission] Requesting camera permission...');
    const requestedPermission = await ImagePicker.requestCameraPermissionsAsync();
    console.log('📷 [Permission] Requested status:', requestedPermission.status);
    
    if (requestedPermission.status === 'granted') {
      console.log('📷 [Permission] Camera permission granted after request');
      return true;
    }
    
    // Permission denied
    console.log('📷 [Permission] Camera permission denied');
    Alert.alert(
      'Izin Kamera Diperlukan',
      'Untuk mengambil foto sampah, aplikasi memerlukan akses kamera. Silakan berikan izin kamera di pengaturan aplikasi.',
      [
        { text: 'Nanti Saja', style: 'cancel' },
        { 
          text: 'Mengerti', 
          onPress: () => {
            console.log('📷 [Permission] User acknowledged camera permission requirement');
          }
        }
      ]
    );
    
    return false;
  } catch (error) {
    console.log('❌ [Permission] Error checking camera permission:', error);
    return false;
  }
};

/**
 * Helper function to check and request gallery permissions
 */
export const checkGalleryPermission = async (): Promise<boolean> => {
  try {
    // Check current permission status
    const currentPermission = await ImagePicker.getMediaLibraryPermissionsAsync();
    
    if (currentPermission.status === 'granted') {
      return true;
    }
    
    // Request permission if not granted
    const requestedPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (requestedPermission.status === 'granted') {
      return true;
    }
    
    // Permission denied
    if (requestedPermission.status === 'denied') {
      Alert.alert(
        'Izin Galeri Diperlukan',
        'Untuk memilih foto sampah dari galeri, aplikasi memerlukan akses galeri. Silakan buka Pengaturan dan berikan izin galeri.',
        [
          { text: 'Nanti Saja', style: 'cancel' },
          { 
            text: 'Buka Pengaturan', 
            onPress: () => {
              console.log('User wants to open settings');
            }
          }
        ]
      );
    }
    
    return false;
  } catch (error) {
    console.log('Error checking gallery permission:', error);
    return false;
  }
};

/**
 * Launch camera with optimal settings and error handling
 */
export const launchCameraAsync = async (): Promise<ImagePicker.ImagePickerResult | null> => {
  try {
    console.log('📷 [Camera] Starting camera launch process...');
    
    const hasPermission = await checkCameraPermission();
    
    if (!hasPermission) {
      console.log('❌ [Camera] No camera permission, aborting...');
      return null;
    }
    
    console.log('📷 [Camera] Permission granted, launching camera...');
    
    // Check if we're in Expo Go and provide fallback
    const isExpoGo = __DEV__ && typeof expo !== 'undefined';
    
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        allowsMultipleSelection: false,
        exif: false,
        base64: false,
      });
      
      console.log('📷 [Camera] Camera result:', result.canceled ? 'canceled' : 'success');
      return result;
    } catch (cameraError: any) {
      console.log('❌ [Camera] Camera failed, trying fallback...');
      
      // If camera fails, immediately offer gallery as alternative
      if (cameraError.message?.includes('Failed to resolve activity')) {
        Alert.alert(
          'Kamera Tidak Tersedia',
          'Kamera tidak dapat diakses di Expo Go. Silakan pilih foto dari galeri sebagai alternatif.',
          [
            { text: 'Batal', style: 'cancel' },
            { 
              text: 'Pilih dari Galeri', 
              onPress: async () => {
                console.log('📷 [Fallback] User chose gallery alternative');
                const galleryResult = await launchImageLibraryAsync();
                return galleryResult;
              }
            }
          ]
        );
        return null;
      }
      
      throw cameraError; // Re-throw if it's a different error
    }
  } catch (error: any) {
    console.log('❌ [Camera] Launch error:', error);
    
    let errorMessage = 'Gagal membuka kamera. ';
    let showGalleryOption = false;
    
    if (error.message?.includes('Camera unavailable') || error.message?.includes('camera is being used')) {
      errorMessage += 'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain yang menggunakan kamera dan coba lagi.';
      showGalleryOption = true;
    } else if (error.message?.includes('permission') || error.message?.includes('Permission')) {
      errorMessage += 'Masalah izin kamera. Pastikan aplikasi memiliki akses kamera di pengaturan.';
    } else if (error.message?.includes('not available') || error.message?.includes('unavailable')) {
      errorMessage += 'Kamera tidak tersedia di perangkat ini.';
      showGalleryOption = true;
    } else {
      errorMessage += 'Terjadi kesalahan tak terduga. Coba restart aplikasi.';
      showGalleryOption = true;
    }
    
    const buttons = showGalleryOption ? [
      { text: 'Tutup', style: 'cancel' as const },
      { 
        text: 'Pilih dari Galeri', 
        onPress: () => {
          console.log('📷 [Fallback] User chose gallery fallback');
          // Return a promise that resolves to launch gallery
          setTimeout(async () => {
            const galleryResult = await launchImageLibraryAsync();
            if (galleryResult && !galleryResult.canceled && galleryResult.assets?.[0]?.uri) {
              // This is a workaround since we can't return from Alert onPress
              console.log('✅ [Fallback] Gallery photo selected');
            }
          }, 100);
        }
      }
    ] : [{ text: 'OK' }];
    
    Alert.alert('Error Kamera', errorMessage, buttons);
    return null;
  }
};

/**
 * Launch image library with optimal settings and error handling
 */
export const launchImageLibraryAsync = async (): Promise<ImagePicker.ImagePickerResult | null> => {
  try {
    const hasPermission = await checkGalleryPermission();
    
    if (!hasPermission) {
      return null;
    }
    
    console.log('🖼️ [Gallery] Permission granted, launching gallery...');
    
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      allowsMultipleSelection: false,
      exif: false,
      base64: false,
    });
    
    console.log('🖼️ [Gallery] Gallery result:', result.canceled ? 'canceled' : 'success');
    
    return result;
  } catch (error: any) {
    console.log('Gallery launch error:', error);
    
    Alert.alert(
      'Error Galeri',
      'Gagal membuka galeri. Pastikan aplikasi memiliki izin akses galeri dan coba lagi.',
      [{ text: 'OK' }]
    );
    return null;
  }
};