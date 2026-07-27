import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** AsyncStorage key — bump when onboarding content/UX changes materially. */
export const ONBOARDING_KEY = 'bingo_onboarding_done_v3';

/**
 * If onboarding not finished yet, bounce to slides before showing login/register.
 */
export function useRequireOnboardingDone() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_KEY).then((v) => {
      if (v !== '1') {
        router.replace('/(auth)/onboarding');
      } else {
        setReady(true);
      }
    });
  }, [router]);

  return ready;
}
