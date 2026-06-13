import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';

export function useMultiUser() {
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);
  const { activeSessions, getAllActiveSessions } = useAuthStore();

  const activeUserCount = getAllActiveSessions().length;
  const hasMultipleUsers = activeUserCount > 1;

  const openUserSwitcher = () => setShowUserSwitcher(true);
  const closeUserSwitcher = () => setShowUserSwitcher(false);

  return {
    showUserSwitcher,
    activeUserCount,
    hasMultipleUsers,
    openUserSwitcher,
    closeUserSwitcher,
  };
}