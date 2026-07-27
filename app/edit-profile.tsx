import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';
import { Input, GlassCard, NoticeBanner, ConfirmModal } from '@/components';
import { Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react-native';

/**
 * Edit Profile — registered as shared Stack screen (edit-profile).
 * router.back() is safe; root layout will NOT bounce this route.
 */
export default function EditProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const updatePassword = useAuthStore((state) => state.updatePassword);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState<{
    message: string;
    variant: 'success' | 'error' | 'info';
  } | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setNotice({ message: 'Semua field harus diisi', variant: 'error' });
      return;
    }
    if (newPassword.length < 6) {
      setNotice({ message: 'Password baru minimal 6 karakter', variant: 'error' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotice({
        message: 'Password baru dan konfirmasi tidak cocok',
        variant: 'error',
      });
      return;
    }

    setIsLoading(true);
    setNotice(null);
    try {
      await updatePassword(newPassword);
      setSuccessOpen(true);
    } catch (err) {
      setNotice({
        message: err instanceof Error ? err.message : 'Gagal mengubah password',
        variant: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.85}
        >
          <ArrowLeft size={22} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={styles.backSpacer} />
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <NoticeBanner
          visible={!!notice}
          message={notice?.message || ''}
          variant={notice?.variant}
          onDismiss={() => setNotice(null)}
        />

        <GlassCard variant="forest" padding="lg" style={styles.card}>
          <Text style={styles.sectionLabel}>ACCOUNT INFO</Text>
          <Text style={styles.fieldLabel}>Nama</Text>
          <Text style={styles.fieldValue}>{user?.name}</Text>
          <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Email</Text>
          <Text style={styles.fieldValue}>{user?.email}</Text>
        </GlassCard>

        <GlassCard variant="forest" padding="lg">
          <View style={styles.lockRow}>
            <Lock size={18} color="#2ECC71" />
            <Text style={styles.sectionTitle}>Ganti Password</Text>
          </View>

          <Input
            label="Password Saat Ini"
            placeholder="Password saat ini"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry={!showCurrentPassword}
            leftIcon={<Lock size={18} color="#75a085" />}
            rightIcon={
              <TouchableOpacity
                onPress={() => setShowCurrentPassword((v) => !v)}
                style={styles.eye}
              >
                {showCurrentPassword ? (
                  <EyeOff size={18} color="#75a085" />
                ) : (
                  <Eye size={18} color="#75a085" />
                )}
              </TouchableOpacity>
            }
          />

          <Input
            label="Password Baru"
            placeholder="Minimal 6 karakter"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry={!showNewPassword}
            leftIcon={<Lock size={18} color="#75a085" />}
            rightIcon={
              <TouchableOpacity
                onPress={() => setShowNewPassword((v) => !v)}
                style={styles.eye}
              >
                {showNewPassword ? (
                  <EyeOff size={18} color="#75a085" />
                ) : (
                  <Eye size={18} color="#75a085" />
                )}
              </TouchableOpacity>
            }
          />

          <Input
            label="Konfirmasi Password"
            placeholder="Ketik ulang password baru"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirmPassword}
            leftIcon={<Lock size={18} color="#75a085" />}
            rightIcon={
              <TouchableOpacity
                onPress={() => setShowConfirmPassword((v) => !v)}
                style={styles.eye}
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} color="#75a085" />
                ) : (
                  <Eye size={18} color="#75a085" />
                )}
              </TouchableOpacity>
            }
          />

          <TouchableOpacity
            style={styles.obsidianBtn}
            onPress={handleChangePassword}
            disabled={isLoading}
            activeOpacity={0.9}
          >
            <Text style={styles.obsidianBtnText}>
              {isLoading ? 'Menyimpan…' : 'Simpan Password Baru'}
            </Text>
          </TouchableOpacity>
        </GlassCard>
      </ScrollView>

      <ConfirmModal
        visible={successOpen}
        title="Berhasil"
        message="Password berhasil diubah. Gunakan password baru saat login berikutnya."
        confirmLabel="OK"
        cancelLabel="Tutup"
        onCancel={() => {
          setSuccessOpen(false);
          router.back();
        }}
        onConfirm={() => {
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
          setSuccessOpen(false);
          router.back();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#001f11' },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(117, 160, 133, 0.28)',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 54, 34, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(117, 160, 133, 0.28)',
  },
  backSpacer: { width: 44 },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  card: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: '#75a085',
    marginBottom: 12,
  },
  fieldLabel: { fontSize: 12, color: '#75a085', marginBottom: 4 },
  fieldValue: { fontSize: 15, fontWeight: '600', color: '#ffffff' },
  lockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  eye: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  obsidianBtn: {
    marginTop: 12,
    backgroundColor: '#111111',
    minHeight: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  obsidianBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
});
