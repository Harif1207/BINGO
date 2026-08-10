import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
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

export type BeforeAfterProofs = {
  beforeUri: string;
  afterUri: string;
};

interface CameraTelemetryModeProps {
  visible: boolean;
  taskLabel?: string;
  onCancel: () => void;
  onConfirm: (proofs: BeforeAfterProofs) => Promise<void> | void;
}

/**
 * Camera Telemetry — wajib foto Before lalu After sebelum selesai.
 */
export function CameraTelemetryMode({
  visible,
  taskLabel,
  onCancel,
  onConfirm,
}: CameraTelemetryModeProps) {
  const [beforeUri, setBeforeUri] = useState<string | null>(null);
  const [afterUri, setAfterUri] = useState<string | null>(null);
  const [step, setStep] = useState<'before' | 'after'>('before');
  const [capturing, setCapturing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const reset = () => {
    setBeforeUri(null);
    setAfterUri(null);
    setStep('before');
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
        if (step === 'before') {
          setBeforeUri(result.assets[0].uri);
        } else {
          setAfterUri(result.assets[0].uri);
        }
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
    if (!beforeUri || !afterUri) {
      setNotice('Foto Before dan After wajib diambil.');
      if (!beforeUri) setStep('before');
      else setStep('after');
      return;
    }

    setSubmitting(true);
    setNotice(null);
    try {
      await onConfirm({ beforeUri, afterUri });
      reset();
    } catch (err) {
      setNotice(
        err instanceof Error ? err.message : 'Tidak bisa mengunggah bukti'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeUri = step === 'before' ? beforeUri : afterUri;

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
              Bukti Before & After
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

        <ScrollView className="flex-1 px-5 py-5" contentContainerStyle={{ paddingBottom: 24 }}>
          <View className="flex-row items-center self-start mb-4 px-3 py-1.5 rounded-full bg-mint-subtle border border-mint/30">
            <ShieldCheck size={14} color="#34D399" />
            <Text className="ml-1.5 text-mint-bright text-[10px] font-bold uppercase tracking-wider">
              Anti-Fraud · Before + After
            </Text>
          </View>

          <View className="flex-row gap-2 mb-4">
            <TouchableOpacity
              onPress={() => setStep('before')}
              className={`flex-1 py-3 rounded-xl border items-center ${
                step === 'before'
                  ? 'bg-mint/20 border-mint'
                  : 'bg-forest-card border-forest-border'
              }`}
            >
              <Text className={`font-bold text-xs ${step === 'before' ? 'text-mint-bright' : 'text-secondary-400'}`}>
                1. BEFORE {beforeUri ? '✓' : '*'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setStep('after')}
              className={`flex-1 py-3 rounded-xl border items-center ${
                step === 'after'
                  ? 'bg-mint/20 border-mint'
                  : 'bg-forest-card border-forest-border'
              }`}
            >
              <Text className={`font-bold text-xs ${step === 'after' ? 'text-mint-bright' : 'text-secondary-400'}`}>
                2. AFTER {afterUri ? '✓' : '*'}
              </Text>
            </TouchableOpacity>
          </View>

          {notice ? (
            <View className="mb-4 px-4 py-3 rounded-xl border border-danger/40 bg-danger/15">
              <Text className="text-red-200 text-sm">{notice}</Text>
            </View>
          ) : null}

          <GlassCard className="mb-5 overflow-hidden" padding="none">
            {activeUri ? (
              <Image
                source={{ uri: activeUri }}
                className="w-full"
                resizeMode="cover"
                style={{ width: '100%', height: 320 }}
              />
            ) : (
              <View className="items-center justify-center min-h-[280px] bg-black/40 px-6 py-10">
                <View className="w-20 h-20 rounded-full items-center justify-center mb-4 border border-mint/40 bg-mint-subtle">
                  <Camera size={36} color="#34D399" />
                </View>
                <Text className="text-white text-base font-semibold text-center mb-2">
                  {step === 'before'
                    ? 'Ambil foto SEBELUM diangkut'
                    : 'Ambil foto SESUDAH diangkut'}
                </Text>
                <Text className="text-secondary-400 text-sm text-center">
                  Kedua foto wajib sebelum menandai tugas selesai.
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

          {!activeUri ? (
            <View className="gap-3">
              <Button
                title={
                  step === 'before'
                    ? 'Ambil Foto Before (Kamera)'
                    : 'Ambil Foto After (Kamera)'
                }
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
              {step === 'before' ? (
                <Button
                  title="Lanjut ke Foto After →"
                  onPress={() => setStep('after')}
                  disabled={submitting}
                  className="bg-mint"
                />
              ) : (
                <Button
                  title={
                    submitting
                      ? 'Mengunggah Before & After...'
                      : 'Konfirmasi & Selesaikan'
                  }
                  onPress={handleConfirm}
                  disabled={submitting || !beforeUri}
                  isLoading={submitting}
                  icon={!submitting ? <Check size={18} color="#fff" /> : undefined}
                  className="bg-mint"
                />
              )}
              <Button
                title="Ambil Ulang"
                variant="outline"
                onPress={() => {
                  if (step === 'before') setBeforeUri(null);
                  else setAfterUri(null);
                }}
                disabled={submitting}
                icon={<RefreshCw size={18} color="#10B981" />}
              />
              {step === 'after' && beforeUri ? (
                <Button
                  title="← Kembali ke Before"
                  variant="secondary"
                  onPress={() => setStep('before')}
                  disabled={submitting}
                />
              ) : null}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export default CameraTelemetryMode;
