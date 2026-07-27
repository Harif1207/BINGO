import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import * as Location from 'expo-location';
import { X, Leaf, Recycle, AlertTriangle } from 'lucide-react-native';
import { useAuthStore } from '@/stores/authStore';
import { useTaskStore } from '@/stores/taskStore';
import { PALEMBANG_CENTER } from '@/constants/palembangLocations';

type DbWasteType = 'organic' | 'recyclable' | 'hazardous';

const WASTE_OPTIONS: {
  type: DbWasteType;
  label: string;
  Icon: typeof Leaf;
  color: string;
}[] = [
  { type: 'organic', label: 'Organic', Icon: Leaf, color: '#2ECC71' },
  { type: 'recyclable', label: 'Recyclable', Icon: Recycle, color: '#6bfe9c' },
  { type: 'hazardous', label: 'Hazardous', Icon: AlertTriangle, color: '#ba1a1a' },
];

interface RequestPickupModalProps {
  visible: boolean;
  onClose?: () => void;
}

/**
 * Thesis-aligned pickup form — Tinggi Volume Sampah (cm), not kg.
 * Forest / obsidian Eco-Professional sheet.
 */
export default function RequestPickupModal({
  visible,
  onClose = () => {},
}: RequestPickupModalProps) {
  const user = useAuthStore((s) => s.user);
  const createPickupRequest = useTaskStore((s) => s.createPickupRequest);

  const [wasteType, setWasteType] = useState<DbWasteType>('organic');
  const [volumeHeightCm, setVolumeHeightCm] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!visible) {
      setWasteType('organic');
      setVolumeHeightCm('');
      setAddress('');
      setError(null);
      setSuccess(false);
      setSubmitting(false);
    }
  }, [visible]);

  const handleSubmit = async () => {
    setError(null);
    const cm = parseFloat(volumeHeightCm.replace(',', '.'));

    if (!address.trim()) {
      setError('Masukkan alamat penjemputan');
      return;
    }
    if (!Number.isFinite(cm) || cm <= 0) {
      setError('Masukkan tinggi volume sampah dalam cm (contoh: 45)');
      return;
    }
    if (cm > 200) {
      setError('Tinggi volume maksimal 200 cm');
      return;
    }
    if (!user) {
      setError('Anda harus login terlebih dahulu');
      return;
    }

    setSubmitting(true);
    try {
      let latitude = PALEMBANG_CENTER.latitude;
      let longitude = PALEMBANG_CENTER.longitude;

      if (Platform.OS !== 'web') {
        try {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status === 'granted') {
            const loc = await Location.getCurrentPositionAsync({});
            latitude = loc.coords.latitude;
            longitude = loc.coords.longitude;
          }
        } catch {
          /* fallback Palembang center */
        }
      }

      await createPickupRequest({
        address: address.trim(),
        wasteType,
        volumeHeightCm: cm,
        latitude,
        longitude,
      });

      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.kav}
        >
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.handle} />

            <View style={styles.header}>
              <View style={styles.flex1}>
                <Text style={styles.title}>Request Pickup</Text>
                <Text style={styles.subtitle}>
                  Use case skripsi · Tinggi volume (cm)
                </Text>
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <X size={20} color="#75a085" />
              </TouchableOpacity>
            </View>

            {success ? (
              <View style={styles.successBox}>
                <Text style={styles.successTitle}>Request terkirim</Text>
                <Text style={styles.successBody}>
                  Petugas akan melihat antrean Anda (SLA 1 jam setelah diterima).
                </Text>
              </View>
            ) : (
              <>
                <Text style={styles.label}>JENIS SAMPAH</Text>
                <View style={styles.typeRow}>
                  {WASTE_OPTIONS.map(({ type, label, Icon, color }) => {
                    const active = wasteType === type;
                    return (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.typeChip,
                          active && {
                            borderColor: color,
                            backgroundColor: `${color}22`,
                          },
                        ]}
                        onPress={() => setWasteType(type)}
                        activeOpacity={0.85}
                      >
                        <Icon size={18} color={active ? color : '#75a085'} />
                        <Text
                          style={[styles.typeLabel, active && { color }]}
                        >
                          {label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.label}>TINGGI VOLUME SAMPAH (CM)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Contoh: 45"
                  placeholderTextColor="#717972"
                  keyboardType="decimal-pad"
                  value={volumeHeightCm}
                  onChangeText={setVolumeHeightCm}
                />
                <Text style={styles.hint}>
                  Ukur tinggi tumpukan/volume sampah dalam centimeter (bukan kg).
                </Text>

                <Text style={styles.label}>ALAMAT PENJEMPUTAN</Text>
                <TextInput
                  style={[styles.input, styles.inputMultiline]}
                  placeholder="Alamat lengkap di Palembang"
                  placeholderTextColor="#717972"
                  value={address}
                  onChangeText={setAddress}
                  multiline
                />

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <TouchableOpacity
                  style={styles.submit}
                  onPress={handleSubmit}
                  disabled={submitting}
                  activeOpacity={0.9}
                >
                  {submitting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.submitText}>Kirim Request</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  kav: {
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#001f11',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderColor: 'rgba(117, 160, 133, 0.35)',
    paddingHorizontal: 20,
    paddingBottom: 28,
    paddingTop: 10,
    maxHeight: '88%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(117, 160, 133, 0.4)',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  flex1: { flex: 1 },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    color: '#75a085',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 54, 34, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(117, 160, 133, 0.28)',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    color: '#75a085',
    marginBottom: 8,
    marginTop: 4,
  },
  hint: {
    fontSize: 11,
    color: '#717972',
    marginTop: -8,
    marginBottom: 14,
    lineHeight: 16,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  typeChip: {
    flex: 1,
    minHeight: 72,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(117, 160, 133, 0.28)',
    backgroundColor: 'rgba(10, 54, 34, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 8,
  },
  typeLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#75a085',
    textAlign: 'center',
  },
  input: {
    minHeight: 52,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(117, 160, 133, 0.28)',
    backgroundColor: 'rgba(10, 54, 34, 0.92)',
    color: '#ffffff',
    paddingHorizontal: 14,
    fontSize: 15,
    marginBottom: 14,
  },
  inputMultiline: {
    minHeight: 80,
    paddingTop: 14,
    textAlignVertical: 'top',
  },
  error: {
    color: '#ffdad6',
    fontSize: 13,
    marginBottom: 12,
  },
  submit: {
    backgroundColor: '#111111',
    minHeight: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginTop: 4,
  },
  submitText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  successBox: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#6bfe9c',
    marginBottom: 8,
  },
  successBody: {
    fontSize: 14,
    color: '#75a085',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 12,
  },
});
