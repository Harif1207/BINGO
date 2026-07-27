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
import {
  User,
  Mail,
  LogOut,
  Settings,
  Award,
  Pencil,
  MessageSquareWarning,
  Moon,
  Sun,
  Languages,
} from 'lucide-react-native';
import { ConfirmModal, NoticeBanner } from '@/components';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore, getThemeColors } from '@/stores/themeStore';
import { useLanguageStore } from '@/stores/languageStore';

/** Citizen Profile — theme + language toggles */
export default function UserProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const c = getThemeColors(theme);
  const language = useLanguageStore((s) => s.language);
  const toggleLanguage = useLanguageStore((s) => s.toggleLanguage);
  const t = useLanguageStore((s) => s.t);

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const doLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setLogoutOpen(false);
      router.replace('/(auth)/login');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Logout gagal');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: c.bg }]} edges={['top']}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: c.surface,
                borderColor: theme === 'dark' ? 'rgba(107,254,156,0.35)' : 'rgba(0,31,17,0.15)',
              },
            ]}
          >
            <User size={36} color={theme === 'dark' ? '#6bfe9c' : c.text} />
          </View>
          <Text style={[styles.name, { color: c.text }]}>{user?.name || 'Warga'}</Text>
          <Text style={[styles.email, { color: c.textMuted }]}>{user?.email}</Text>
          <View style={styles.roleChip}>
            <Text style={[styles.roleText, { color: theme === 'dark' ? '#6bfe9c' : c.text }]}>
              {t('citizen')}
            </Text>
          </View>
        </View>

        <NoticeBanner
          visible={!!notice}
          message={notice || ''}
          variant="error"
          onDismiss={() => setNotice(null)}
        />

        <View
          style={[
            styles.card,
            {
              backgroundColor: c.surface,
              borderColor: c.border,
              ...(theme === 'light'
                ? {
                    shadowColor: '#000',
                    shadowOpacity: 0.05,
                    shadowRadius: 8,
                    shadowOffset: { width: 0, height: 2 },
                    elevation: 2,
                  }
                : {}),
            },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: c.textMuted }]}>
            {t('account').toUpperCase()}
          </Text>
          <View style={styles.row}>
            <User size={18} color={c.textMuted} />
            <View style={styles.rowBody}>
              <Text style={[styles.rowLabel, { color: c.textMuted }]}>{t('name')}</Text>
              <Text style={[styles.rowValue, { color: c.text }]}>{user?.name}</Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: c.border }]} />
          <View style={styles.row}>
            <Mail size={18} color={c.textMuted} />
            <View style={styles.rowBody}>
              <Text style={[styles.rowLabel, { color: c.textMuted }]}>{t('email')}</Text>
              <Text style={[styles.rowValue, { color: c.text }]}>{user?.email}</Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: c.border }]} />
          <View style={styles.row}>
            <Award size={18} color={c.mint} />
            <View style={styles.rowBody}>
              <Text style={[styles.rowLabel, { color: c.textMuted }]}>{t('ecoPoints')}</Text>
              <Text style={[styles.rowValue, { color: c.text }]}>
                {(user?.bingoPoints ?? 0).toLocaleString('id-ID')} PTS
              </Text>
            </View>
          </View>
        </View>

        {/* Theme + Language toggles */}
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[
              styles.toggleBtn,
              { backgroundColor: c.surface, borderColor: c.border },
            ]}
            onPress={toggleTheme}
            activeOpacity={0.85}
          >
            {theme === 'dark' ? (
              <Sun size={18} color={c.mint} />
            ) : (
              <Moon size={18} color={c.mint} />
            )}
            <Text style={[styles.toggleLabel, { color: c.text }]}>
              {t('theme')}: {theme === 'dark' ? t('themeLight') : t('themeDark')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.toggleBtn,
              { backgroundColor: c.surface, borderColor: c.border },
            ]}
            onPress={toggleLanguage}
            activeOpacity={0.85}
          >
            <Languages size={18} color={c.mint} />
            <Text style={[styles.toggleLabel, { color: c.text }]}>
              {t('language')}: {language === 'id' ? 'ID' : 'EN'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.obsidianBtn}
          activeOpacity={0.9}
          onPress={() => router.push('/edit-profile')}
        >
          <Pencil size={18} color="#fff" />
          <Text style={styles.obsidianBtnText}>{t('editProfile')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.complaintBtn,
            {
              backgroundColor: theme === 'dark' ? '#0a3622' : '#001f11',
              borderColor: 'rgba(107, 254, 156, 0.35)',
            },
          ]}
          activeOpacity={0.9}
          onPress={() => router.push('/(tabs-user)/complaint')}
        >
          <MessageSquareWarning size={18} color="#6bfe9c" />
          <Text style={styles.complaintBtnText}>{t('complaint')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.secondaryBtn,
            { backgroundColor: c.card, borderColor: c.border },
          ]}
          activeOpacity={0.85}
          onPress={() => router.push('/settings')}
        >
          <Settings size={18} color={c.text} />
          <Text style={[styles.secondaryBtnText, { color: c.text }]}>
            {t('settings')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutBtn}
          activeOpacity={0.9}
          onPress={() => setLogoutOpen(true)}
        >
          <LogOut size={18} color={c.danger} />
          <Text style={[styles.logoutText, { color: c.danger }]}>{t('signOut')}</Text>
        </TouchableOpacity>
      </ScrollView>

      <ConfirmModal
        visible={logoutOpen}
        title={t('signOut')}
        message={t('logoutConfirm')}
        confirmLabel={t('signOut')}
        cancelLabel={t('cancel')}
        destructive
        loading={loggingOut}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={doLogout}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingBottom: 40, paddingHorizontal: 20 },
  hero: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 24,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  email: {
    marginTop: 4,
    fontSize: 13,
  },
  roleChip: {
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(107, 254, 156, 0.25)',
  },
  roleText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  card: {
    marginBottom: 16,
    borderRadius: 8,
    padding: 20,
    borderWidth: 1,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
  },
  rowBody: { flex: 1 },
  rowLabel: { fontSize: 11, marginBottom: 2 },
  rowValue: { fontSize: 15, fontWeight: '600' },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 10,
  },
  toggleRow: {
    gap: 10,
    marginBottom: 16,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  obsidianBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#111111',
    minHeight: 56,
    borderRadius: 8,
    marginBottom: 12,
  },
  obsidianBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  complaintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 56,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
  },
  complaintBtnText: {
    color: '#6bfe9c',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(186, 26, 26, 0.08)',
    minHeight: 56,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(186, 26, 26, 0.35)',
    marginTop: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
