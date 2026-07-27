import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Camera,
  Image as ImageIcon,
  X,
  ShieldCheck,
  RefreshCw,
  Check,
} from 'lucide-react-native';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/Button';
import {
  launchCameraAsync,
  launchImageLibraryAsync,
} from '@/utils/imagePickerHelpers';

interface CameraTelemetryModeProps {
  visible: boolean;
  taskLabel?: string;
  onCancel: () => void;
  onConfirm: (localUri: string) => Promise<void> | void;
}

/**
 * Camera Telemetry Mode — no Alert.alert (web-frame safe).
 */
export function CameraTelemetryMode({
  visible,
  taskLabel,
  onCancel,
  onConfirm,
}: CameraTelemetryModeProps) {
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const reset = () => {
    setPreviewUri(null);
    setCapturing(false);
    setSubmitting(false);
    setNotice(null);
  };

  const handleClose = () => {
    if (submitting) return;
    reset();
    onCancel();
  };

  const capture = async (source: 'camera' | 'gallery') => {
    setCapturing(true);
    setNotice(null);
    try {
      const result =
        source === 'camera'
          ? await launchCameraAsync()
          : await launchImageLibraryAsync();

      if (result && !result.canceled && result.assets?.[0]?.uri) {
        setPreviewUri(result.assets[0].uri);
      }
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : 'Tidak bisa mengambil foto'
      );
    } finally {
      setCapturing(false);
    }
  };

  const handleConfirm = async () => {
    if (!previewUri) {
      setNotice('Bukti diperlukan — ambil atau pilih foto terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    setNotice(null);
    try {
      await onConfirm(previewUri);
      reset();
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : 'Tidak bisa mengunggah bukti'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <SafeAreaView className="flex-1 bg-forest-bg">
        <View className="px-5 pt-2 pb-4 flex-row items-center justify-between border-b border-forest-border">
          <View className="flex-1 pr-3">
            <Text className="text-mint-bright text-[10px] font-bold uppercase tracking-widest">
              Camera Telemetry Mode
            </Text>
            <Text className="text-white text-lg font-semibold mt-0.5" numberOfLines={1}>
              Bukti penyelesaian
            </Text>
            {taskLabel ? (
              <Text className="text-secondary-500 text-xs mt-0.5" numberOfLines={1}>
                {taskLabel}
              </Text>
            ) : null}
          </View>
          <TouchableOpacity
            onPress={handleClose}
            disabled={submitting}
            className="w-10 h-10 rounded-full items-center justify-center bg-forest-card border border-forest-border"
          >
            <X size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <View className="flex-1 px-5 py-5">
          <View className="flex-row items-center self-start mb-4 px-3 py-1.5 rounded-full bg-mint-subtle border border-mint/30">
            <ShieldCheck size={14} color="#34D399" />
            <Text className="ml-1.5 text-mint-bright text-[10px] font-bold uppercase tracking-wider">
              Anti-Fraud Proof
            </Text>
          </View>

          {notice ? (
            <View className="mb-4 px-4 py-3 rounded-xl border border-danger/40 bg-danger/15">
              <Text className="text-red-200 text-sm">{notice}</Text>
            </View>
          ) : null}

          <GlassCard className="flex-1 mb-5 overflow-hidden" padding="none">
            {previewUri ? (
              <Image
                source={{ uri: previewUri }}
                className="w-full h-full"
                resizeMode="cover"
                style={{ width: '100%', height: '100%', minHeight: 320 }}
              />
            ) : (
              <View className="flex-1 items-center justify-center min-h-[320px] bg-black/40 px-6">
                <View className="w-20 h-20 rounded-full items-center justify-center mb-4 border border-mint/40 bg-mint-subtle">
                  <Camera size={36} color="#34D399" />
                </View>
                <Text className="text-white text-base font-semibold text-center mb-2">
                  Ambil foto kondisi tong / lokasi
                </Text>
                <Text className="text-secondary-400 text-sm text-center">
                  Foto wajib sebelum menandai tugas selesai.
                </Text>
              </View>
            )}
          </GlassCard>

          {capturing ? (
            <View className="items-center mb-4">
              <ActivityIndicator color="#10B981" />
              <Text className="text-secondary-400 text-xs mt-2">Membuka kamera...</Text>
            </View>
          ) : null}

          {!previewUri ? (
            <View className="gap-3">
              <Button
                title="Ambil Foto (Kamera)"
                onPress={() => capture('camera')}
                disabled={capturing || submitting}
                isLoading={capturing}
                icon={<Camera size={18} color="#fff" />}
                className="bg-mint"
              />
              <Button
                title="Pilih dari Galeri"
                variant="outline"
                onPress={() => capture('gallery')}
                disabled={capturing || submitting}
                icon={<ImageIcon size={18} color="#10B981" />}
              />
              <Button title="Batal" variant="secondary" onPress={handleClose} />
            </View>
          ) : (
            <View className="gap-3">
              <Button
                title={submitting ? 'Mengunggah...' : 'Konfirmasi & Selesaikan'}
                onPress={handleConfirm}
                disabled={submitting}
                isLoading={submitting}
                icon={!submitting ? <Check size={18} color="#fff" /> : undefined}
                className="bg-mint"
              />
              <Button
                title="Ambil Ulang"
                variant="outline"
                onPress={() => setPreviewUri(null)}
                disabled={submitting}
                icon={<RefreshCw size={18} color="#10B981" />}
              />
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export default CameraTelemetryMode;
