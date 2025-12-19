import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { X, Camera, MapPin } from 'lucide-react-native';
import { Button, Input, Card } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { useTaskStore } from '@/stores/taskStore';
import { WasteType, PickupRequest } from '@/types';

interface RequestPickupModalProps {
  visible: boolean;
  onClose: () => void;
  userLocation: Location.LocationObject | null;
}

const wasteTypes: { type: WasteType; label: string; icon: string }[] = [
  { type: 'organic', label: 'Organic', icon: '🥬' },
  { type: 'recyclable', label: 'Recyclable', icon: '♻️' },
  { type: 'hazardous', label: 'Hazardous', icon: '⚠️' },
  { type: 'general', label: 'General', icon: '🗑️' },
];

export default function RequestPickupModal({
  visible,
  onClose,
  userLocation,
}: RequestPickupModalProps) {
  const user = useAuthStore((state) => state.user);
  const addPickupRequest = useTaskStore((state) => state.addPickupRequest);
  const addTask = useTaskStore((state) => state.addTask);

  const [selectedType, setSelectedType] = useState<WasteType>('general');
  const [weight, setWeight] = useState('');
  const [address, setAddress] = useState('');
  const [photoUri, setPhotoUri] = useState<string>();
  const [isSearching, setIsSearching] = useState(false);

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!address.trim()) {
      Alert.alert('Error', 'Please enter a pickup address');
      return;
    }

    if (!weight.trim() || parseFloat(weight) <= 0) {
      Alert.alert('Error', 'Please enter a valid weight');
      return;
    }

    if (!user || !userLocation) {
      Alert.alert('Error', 'User information not available');
      return;
    }

    setIsSearching(true);

    // Simulate finding collector (2 seconds delay)
    setTimeout(() => {
      const request: PickupRequest = {
        id: `req-${Date.now()}`,
        userId: user.id,
        userName: user.name,
        location: {
          latitude: userLocation.coords.latitude,
          longitude: userLocation.coords.longitude,
        },
        address: address.trim(),
        wasteType: selectedType,
        estimatedWeight: parseFloat(weight),
        photoUri,
        status: 'pending',
        createdAt: new Date(),
        priority: selectedType === 'hazardous' ? 'high' : 'medium',
      };

      addPickupRequest(request);

      // Create a task for collectors
      addTask({
        id: `task-${Date.now()}`,
        type: 'pickup-request',
        location: request.location,
        address: request.address,
        description: `Pickup request: ${weight}kg of ${selectedType} waste`,
        priority: request.priority,
        status: 'new',
        createdAt: new Date(),
        pickupRequest: request,
      });

      setIsSearching(false);
      Alert.alert(
        'Success!',
        'Your pickup request has been submitted. A collector will be assigned shortly.',
        [{ text: 'OK', onPress: handleClose }]
      );
    }, 2000);
  };

  const handleClose = () => {
    setSelectedType('general');
    setWeight('');
    setAddress('');
    setPhotoUri(undefined);
    setIsSearching(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[90%]">
          {/* Header */}
          <View className="flex-row items-center justify-between p-6 border-b border-secondary-200">
            <Text className="text-secondary-900 text-xl font-bold">
              Request Pickup
            </Text>
            <TouchableOpacity onPress={handleClose}>
              <X size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView className="px-6 py-4">
            {/* Waste Type Selection */}
            <Text className="text-secondary-700 font-medium mb-3">
              Waste Type
            </Text>
            <View className="flex-row flex-wrap gap-3 mb-6">
              {wasteTypes.map((item) => (
                <TouchableOpacity
                  key={item.type}
                  className={`flex-1 min-w-[45%] py-4 px-3 rounded-xl border-2 ${
                    selectedType === item.type
                      ? 'bg-primary-50 border-primary'
                      : 'bg-white border-secondary-200'
                  }`}
                  onPress={() => setSelectedType(item.type)}
                >
                  <View className="items-center">
                    <Text className="text-2xl mb-1">{item.icon}</Text>
                    <Text
                      className={`font-semibold text-sm ${
                        selectedType === item.type
                          ? 'text-primary'
                          : 'text-secondary-600'
                      }`}
                    >
                      {item.label}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Address */}
            <Input
              label="Pickup Address"
              placeholder="Enter pickup location"
              value={address}
              onChangeText={setAddress}
              leftIcon={<MapPin size={20} color="#6B7280" />}
              multiline
            />

            {/* Weight */}
            <Input
              label="Estimated Weight (kg)"
              placeholder="e.g., 5"
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
            />

            {/* Photo Upload */}
            <Text className="text-secondary-700 font-medium mb-3">
              Photo (Optional)
            </Text>
            <TouchableOpacity onPress={handlePickImage}>
              <Card variant="outlined" className="items-center py-6">
                {photoUri ? (
                  <View>
                    <Text className="text-primary font-semibold">
                      Photo Added ✓
                    </Text>
                  </View>
                ) : (
                  <View className="items-center">
                    <Camera size={32} color="#10B981" />
                    <Text className="text-primary font-semibold mt-2">
                      Add Photo
                    </Text>
                  </View>
                )}
              </Card>
            </TouchableOpacity>
          </ScrollView>

          {/* Footer */}
          <View className="p-6 border-t border-secondary-200">
            <Button
              title={isSearching ? 'Finding Collector...' : 'Request Pickup'}
              onPress={handleSubmit}
              isLoading={isSearching}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
