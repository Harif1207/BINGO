import React, { useEffect, useMemo, useState } from 'react';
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
  ScrollView,
} from 'react-native';
import { X, Leaf, Recycle, AlertTriangle, Trash2, MapPin } from 'lucide-react-native';
import { useAuthStore } from '@/stores/authStore';
import { useTaskStore } from '@/stores/taskStore';
import { useBinStore } from '@/stores/binStore';
import { SmartBin } from '@/types';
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
  /** Pre-select tong dari peta */
  initialBinId?: string | null;
}

function fillColor(level: number) {
  if (level >= 90) return '#ba1a1a';
  if (level >= 70) return '#F59E0B';
  return '#2ECC71';
}

/**
 * Pickup: pilih tong IoT (alamat & koordinat otomatis), bukan ketik jalan manual.
 */
export default function RequestPickupModal({
  visible,
  onClose = () => {},
  initialBinId = null,
}: RequestPickupModalProps) {
  const user = useAuthStore((s) => s.user);
  const createPickupRequest = useTaskStore((s) => s.createPickupRequest);
  const bins = useBinStore((s) => s.bins);
  const fetchBins = useBinStore((s) => s.fetchBins);

  const [wasteType, setWasteType] = useState<DbWasteType>('organic');
  const [volumeHeightCm, setVolumeHeightCm] = useState('');
  const [selectedBinId, setSelectedBinId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const sortedBins = useMemo(() => {
    return [...bins].sort((a, b) => {
      if (b.fillLevel !== a.fillLevel) return b.fillLevel - a.fillLevel;
      return (a.name || a.id).localeCompare(b.name || b.id);
    });
  }, [bins]);

  const selectedBin: SmartBin | null = useMemo(
    () => bins.find((b) => b.id === selectedBinId) || null,
    [bins, selectedBinId]
  );

  useEffect(() => {
    if (visible) {
      void fetchBins();
    } else {
      setWasteType('organic');
      setVolumeHeightCm('');
      setSelectedBinId(null);
      setNote('');
      setError(null);
      setSuccess(false);
      setSubmitting(false);
    }
  }, [visible, fetchBins]);

  const isBinCritical = (selectedBin?.fillLevel ?? 0) >= 90;

  // Prefill tinggi dari IoT: isi% × 30cm max payload
  useEffect(() => {
    if (!selectedBin || volumeHeightCm) return;
    const estimate = Math.max(
      1,
      Math.round((selectedBin.fillLevel / 100) * 30)
    );
    setVolumeHeightCm(String(estimate));
  }, [selectedBin?.id]);

  // Auto-pilih tong yang masih boleh request manual (bukan penuh)
  useEffect(() => {
    if (!visible) return;
    if (initialBinId && bins.some((b) => b.id === initialBinId)) {
      setSelectedBinId(initialBinId);
      return;
    }
    if (!selectedBinId && sortedBins.length > 0) {
      const eligible =
        sortedBins.find((b) => b.fillLevel < 90) || sortedBins[0];
      setSelectedBinId(eligible.id);
    }
  }, [visible, initialBinId, bins, sortedBins, selectedBinId]);

  const handleSubmit = async () => {
    setError(null);
    const cm = parseFloat(volumeHeightCm.replace(',', '.'));

    if (!selectedBin) {
      setError('Pilih tong pintar terlebih dahulu');
      return;
    }
    if (selectedBin.fillLevel >= 90) {
      setError(
        'Sistem Otomatis: Sensor telah mendeteksi penuh dan otomatis memanggil petugas. Input manual dinonaktifkan.'
      );
      return;
    }
    if (!Number.isFinite(cm) || cm <= 0) {
      setError('Masukkan tinggi volume sampah dalam cm (contoh: 15)');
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

    const address = [
      selectedBin.name,
      selectedBin.address || selectedBin.location.address,
      note.trim() ? `Catatan: ${note.trim()}` : null,
      `(${selectedBin.id})`,
    ]
      .filter(Boolean)
      .join(' · ');

    setSubmitting(true);
    try {
      await createPickupRequest({
        address,
        wasteType,
        volumeHeightCm: cm,
        latitude: selectedBin.location.latitude || PALEMBANG_CENTER.latitude,
        longitude: selectedBin.location.longitude || PALEMBANG_CENTER.longitude,
      });

      setSuccess(true);
      setTimeout(() => onClose(), 1200);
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
                  Pilih tong IoT · alamat otomatis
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
                  Petugas akan menuju tong yang Anda pilih (SLA 1 jam setelah diterima).
                </Text>
              </View>
            ) : (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                style={styles.scroll}
              >
                <Text style={styles.label}>PILIH TONG PINTAR</Text>
                {sortedBins.length === 0 ? (
                  <Text style={styles.hint}>Memuat daftar tong…</Text>
                ) : (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.binRow}
                  >
                    {sortedBins.map((bin) => {
                      const active = bin.id === selectedBinId;
                      const color = fillColor(bin.fillLevel);
                      return (
                        <TouchableOpacity
                          key={bin.id}
                          style={[
                            styles.binChip,
                            active && {
                              borderColor: color,
                              backgroundColor: `${color}22`,
                            },
                          ]}
                          onPress={() => {
                            setSelectedBinId(bin.id);
                            setVolumeHeightCm('');
                          }}
                          activeOpacity={0.85}
                        >
                          <Trash2 size={16} color={active ? color : '#75a085'} />
                          <Text
                            style={[styles.binName, active && { color }]}
                            numberOfLines={1}
                          >
                            {bin.name}
                          </Text>
                          <Text style={[styles.binFill, { color }]}>
                            {Math.round(bin.fillLevel)}%
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}

                {selectedBin ? (
                  <View style={styles.addrBox}>
                    <MapPin size={16} color="#6bfe9c" />
                    <View style={styles.flex1}>
                      <Text style={styles.addrTitle}>{selectedBin.name}</Text>
                      <Text style={styles.addrBody}>
                        {selectedBin.address ||
                          selectedBin.location.address ||
                          selectedBin.id}
                      </Text>
                    </View>
                  </View>
                ) : null}

                {isBinCritical ? (
                  <View style={styles.autoBanner}>
                    <AlertTriangle size={18} color="#fecaca" />
                    <Text style={styles.autoBannerText}>
                      Sistem Otomatis: Alat (Sensor) telah mendeteksi penuh dan
                      otomatis memanggil petugas. Input manual dinonaktifkan.
                    </Text>
                  </View>
                ) : null}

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
                        <Text style={[styles.typeLabel, active && { color }]}>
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
                  Otomatis dari isi tong IoT (estimasi). Bisa diubah manual.
                </Text>

                <Text style={styles.label}>CATATAN (OPSIONAL)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Contoh: dekat pintu gerbang"
                  placeholderTextColor="#717972"
                  value={note}
                  onChangeText={setNote}
                />

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <TouchableOpacity
                  style={[
                    styles.submit,
                    (submitting || isBinCritical) && styles.submitDisabled,
                  ]}
                  onPress={handleSubmit}
                  disabled={submitting || isBinCritical}
                  activeOpacity={0.9}
                >
                  {submitting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.submitText}>
                      {isBinCritical ? 'Request Manual Dinonaktifkan' : 'Kirim Request'}
                    </Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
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
  kav: { justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#001f11',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderColor: 'rgba(117, 160, 133, 0.35)',
    paddingHorizontal: 20,
    paddingBottom: 28,
    paddingTop: 10,
    maxHeight: '90%',
  },
  scroll: { maxHeight: 520 },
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
    marginBottom: 16,
  },
  flex1: { flex: 1 },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: -0.3,
  },
  subtitle: { marginTop: 4, fontSize: 12, color: '#75a085' },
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
  binRow: { gap: 8, paddingBottom: 8, paddingRight: 8 },
  binChip: {
    width: 128,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(117, 160, 133, 0.28)',
    backgroundColor: 'rgba(10, 54, 34, 0.92)',
    padding: 10,
    gap: 4,
  },
  binName: { fontSize: 12, fontWeight: '600', color: '#75a085' },
  binFill: { fontSize: 16, fontWeight: '800' },
  addrBox: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    backgroundColor: 'rgba(10, 54, 34, 0.92)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(107, 254, 156, 0.35)',
    padding: 12,
    marginBottom: 14,
  },
  addrTitle: { color: '#fff', fontWeight: '700', fontSize: 14, marginBottom: 2 },
  addrBody: { color: '#75a085', fontSize: 12, lineHeight: 17 },
  autoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: 'rgba(186, 26, 26, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(254, 202, 202, 0.45)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  autoBannerText: {
    flex: 1,
    color: '#fecaca',
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
  },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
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
  error: { color: '#ffdad6', fontSize: 13, marginBottom: 12 },
  submit: {
    backgroundColor: '#111111',
    minHeight: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginTop: 4,
    marginBottom: 12,
  },
  submitDisabled: {
    opacity: 0.45,
  },
  submitText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  successBox: { paddingVertical: 32, alignItems: 'center' },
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
