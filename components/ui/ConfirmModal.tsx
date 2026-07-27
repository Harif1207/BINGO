import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useThemeStore, getThemeColors } from '@/stores/themeStore';

type ConfirmModalProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * In-frame confirm dialog — replaces Alert.alert (stays inside Android web bezel).
 */
export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Ya',
  cancelLabel = 'Batal',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const theme = useThemeStore((s) => s.theme);
  const c = getThemeColors(theme);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.backdrop} onPress={onCancel}>
        <Pressable
          style={[styles.sheet, { backgroundColor: c.card, borderColor: c.border }]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[styles.title, { color: c.text }]}>{title}</Text>
          <Text style={[styles.message, { color: c.textMuted }]}>{message}</Text>

          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.btn, styles.btnGhost, { borderColor: c.border }]}
              onPress={onCancel}
              disabled={loading}
              className="min-h-[48px]"
            >
              <Text style={[styles.btnGhostText, { color: c.textMuted }]}>
                {cancelLabel}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.btn,
                {
                  backgroundColor: destructive ? c.danger : c.mint,
                },
              ]}
              onPress={onConfirm}
              disabled={loading}
              className="min-h-[48px]"
            >
              <Text style={styles.btnPrimaryText}>
                {loading ? '...' : confirmLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

type NoticeBannerProps = {
  visible: boolean;
  message: string;
  variant?: 'success' | 'error' | 'info';
  onDismiss?: () => void;
};

export function NoticeBanner({
  visible,
  message,
  variant = 'info',
  onDismiss,
}: NoticeBannerProps) {
  const theme = useThemeStore((s) => s.theme);
  const c = getThemeColors(theme);
  if (!visible) return null;

  const bg =
    variant === 'success'
      ? c.mintSoft
      : variant === 'error'
        ? 'rgba(239,68,68,0.15)'
        : c.mintSoft;
  const color =
    variant === 'error' ? c.danger : variant === 'success' ? c.mint : c.text;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onDismiss}
      style={[styles.banner, { backgroundColor: bg, borderColor: c.border }]}
    >
      <Text style={[styles.bannerText, { color }]}>{message}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    marginHorizontal: 16,
    marginBottom: 28,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGhost: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  btnGhostText: {
    fontWeight: '600',
    fontSize: 15,
  },
  btnPrimaryText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  banner: {
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
