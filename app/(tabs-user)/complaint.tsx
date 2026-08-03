import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Camera,
  MessageSquareWarning,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react-native';
import { GlassCard } from '@/components';
import { useAuthStore } from '@/stores/authStore';

/**
 * UC Pengaduan (Warga) — thesis activity diagram.
 * Forest / GlassCard / Obsidian Eco-Professional.
 * Photo is mock-upload for demo (camera icon) until storage pipeline lands.
 */
export default function ComplaintScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const [description, setDescription] = useState('');
  const [photoAttached, setPhotoAttached] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMockPhoto = () => {
    setPhotoAttached(true);
    setError(null);
  };

  const handleSubmit = async () => {
    setError(null);
    if (!description.trim() || description.trim().length < 10) {
      setError('Deskripsi pengaduan minimal 10 karakter');
      return;
    }
    if (!photoAttached) {
      setError('Lampirkan foto bukti (tombol kamera)');
      return;
    }

    setSubmitting(true);
    try {
      const { isSupabaseConfigured, supabase } = await import('@/lib/supabase');
      if (!isSupabaseConfigured || !user?.id) {
        throw new Error('Sesi tidak valid');
      }

      const { error: insertError } = await supabase.from('complaints').insert({
        user_id: user.id,
        user_name: user.name || user.email || 'Warga',
        description: description.trim(),
        photo_url: photoAttached ? 'demo://bukti_pengaduan' : null,
        status: 'open',
      } as never);

      if (insertError) throw insertError;
      setSubmitted(true);
    } catch {
      setError('Gagal mengirim pengaduan. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <ArrowLeft size={20} color="#75a085" />
        </TouchableOpacity>
        <View style={styles.flex1}>
          <Text style={styles.title}>Pengaduan</Text>
          <Text style={styles.subtitle}>Use case warga · bukti foto</Text>
        </View>
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {submitted ? (
          <GlassCard variant="forest" padding="lg" style={styles.successCard}>
            <CheckCircle2 size={40} color="#6bfe9c" />
            <Text style={styles.successTitle}>Pengaduan terkirim</Text>
            <Text style={styles.successBody}>
              Terima kasih, {user?.name?.split(' ')[0] || 'warga'}. Tim BinGo!
              akan meninjau laporan Anda.
            </Text>
            <TouchableOpacity
              style={styles.obsidianBtn}
              onPress={() => router.back()}
              activeOpacity={0.9}
            >
              <Text style={styles.obsidianBtnText}>Kembali ke Profil</Text>
            </TouchableOpacity>
          </GlassCard>
        ) : (
          <>
            <GlassCard variant="forest" padding="md" style={styles.stack}>
              <View style={styles.infoRow}>
                <MessageSquareWarning size={18} color="#2ECC71" />
                <Text style={styles.infoText}>
                  Laporkan layanan terlambat, tong rusak, atau masalah
                  kebersihan di lingkungan Anda.
                </Text>
              </View>
            </GlassCard>

            <Text style={styles.label}>DESKRIPSI PENGADUAN</Text>
            <GlassCard variant="forest" padding="none" style={styles.stack}>
              <TextInput
                style={styles.textArea}
                placeholder="Jelaskan keluhan Anda secara jelas…"
                placeholderTextColor="#717972"
                multiline
                value={description}
                onChangeText={setDescription}
                textAlignVertical="top"
              />
            </GlassCard>

            <Text style={styles.label}>FOTO BUKTI</Text>
            <TouchableOpacity
              style={[
                styles.photoBtn,
                photoAttached && styles.photoBtnDone,
              ]}
              onPress={handleMockPhoto}
              activeOpacity={0.88}
            >
              {photoAttached ? (
                <>
                  <ImageIcon size={22} color="#6bfe9c" />
                  <View style={styles.flex1}>
                    <Text style={styles.photoTitleDone}>Foto terlampir</Text>
                    <Text style={styles.photoSub}>
                      bukti_pengaduan_mock.jpg (demo)
                    </Text>
                  </View>
                  <CheckCircle2 size={18} color="#6bfe9c" />
                </>
              ) : (
                <>
                  <View style={styles.cameraIcon}>
                    <Camera size={22} color="#ffffff" />
                  </View>
                  <View style={styles.flex1}>
                    <Text style={styles.photoTitle}>Ambil / unggah foto</Text>
                    <Text style={styles.photoSub}>
                      Wajib sebagai bukti pengaduan
                    </Text>
                  </View>
                </>
              )}
            </TouchableOpacity>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <TouchableOpacity
              style={styles.obsidianBtn}
              onPress={handleSubmit}
              disabled={submitting}
              activeOpacity={0.9}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.obsidianBtnText}>Kirim Pengaduan</Text>
              )}
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#001f11',
  },
  flex: { flex: 1 },
  flex1: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(117, 160, 133, 0.28)',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(10, 54, 34, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(117, 160, 133, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
    color: '#75a085',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  stack: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#75a085',
    lineHeight: 20,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    color: '#75a085',
    marginBottom: 8,
  },
  textArea: {
    minHeight: 140,
    padding: 16,
    color: '#ffffff',
    fontSize: 15,
    lineHeight: 22,
  },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 72,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 20,
    backgroundColor: 'rgba(10, 54, 34, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(117, 160, 133, 0.28)',
  },
  photoBtnDone: {
    borderColor: 'rgba(107, 254, 156, 0.45)',
    backgroundColor: 'rgba(46, 204, 113, 0.08)',
  },
  cameraIcon: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
  },
  photoTitleDone: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6bfe9c',
  },
  photoSub: {
    marginTop: 2,
    fontSize: 12,
    color: '#75a085',
  },
  error: {
    color: '#ffdad6',
    fontSize: 13,
    marginBottom: 12,
  },
  obsidianBtn: {
    backgroundColor: '#111111',
    minHeight: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginTop: 4,
  },
  obsidianBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  successCard: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 28,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  successBody: {
    fontSize: 14,
    color: '#75a085',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 8,
  },
});
