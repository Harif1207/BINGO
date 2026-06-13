/**
 * Safe Haptics Utility
 * 
 * This module provides a safe wrapper around expo-haptics that gracefully
 * handles cases where the module is not available (e.g., due to installation
 * issues, cache problems, or path resolution errors).
 * 
 * If expo-haptics is unavailable, all functions become no-ops (do nothing)
 * instead of crashing the app.
 */

let Haptics: any = null;
let isHapticsAvailable = false;

// Attempt to load expo-haptics safely
try {
  Haptics = require('expo-haptics');
  isHapticsAvailable = true;
  console.log('✅ expo-haptics loaded successfully');
} catch (error) {
  console.warn('⚠️ expo-haptics not available:', error);
  console.warn('⚠️ Haptic feedback will be disabled. This is not a critical error.');
  isHapticsAvailable = false;
}

/**
 * Trigger a light impact haptic feedback
 * Safe to call even if expo-haptics is not available
 */
export const triggerLightImpact = async (): Promise<void> => {
  if (!isHapticsAvailable || !Haptics) return;
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch (error) {
    console.warn('Haptics light impact failed:', error);
  }
};

/**
 * Trigger a medium impact haptic feedback
 * Safe to call even if expo-haptics is not available
 */
export const triggerMediumImpact = async (): Promise<void> => {
  if (!isHapticsAvailable || !Haptics) return;
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch (error) {
    console.warn('Haptics medium impact failed:', error);
  }
};

/**
 * Trigger a heavy impact haptic feedback
 * Safe to call even if expo-haptics is not available
 */
export const triggerHeavyImpact = async (): Promise<void> => {
  if (!isHapticsAvailable || !Haptics) return;
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  } catch (error) {
    console.warn('Haptics heavy impact failed:', error);
  }
};

/**
 * Trigger a success notification haptic feedback
 * Safe to call even if expo-haptics is not available
 */
export const triggerSuccessNotification = async (): Promise<void> => {
  if (!isHapticsAvailable || !Haptics) return;
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (error) {
    console.warn('Haptics success notification failed:', error);
  }
};

/**
 * Trigger a warning notification haptic feedback
 * Safe to call even if expo-haptics is not available
 */
export const triggerWarningNotification = async (): Promise<void> => {
  if (!isHapticsAvailable || !Haptics) return;
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch (error) {
    console.warn('Haptics warning notification failed:', error);
  }
};

/**
 * Trigger an error notification haptic feedback
 * Safe to call even if expo-haptics is not available
 */
export const triggerErrorNotification = async (): Promise<void> => {
  if (!isHapticsAvailable || !Haptics) return;
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch (error) {
    console.warn('Haptics error notification failed:', error);
  }
};

/**
 * Trigger a selection haptic feedback
 * Safe to call even if expo-haptics is not available
 */
export const triggerSelection = async (): Promise<void> => {
  if (!isHapticsAvailable || !Haptics) return;
  try {
    await Haptics.selectionAsync();
  } catch (error) {
    console.warn('Haptics selection failed:', error);
  }
};

/**
 * Check if haptics are available on this device
 */
export const isHapticsSupported = (): boolean => {
  return isHapticsAvailable;
};

// Export a default object with all functions
export default {
  triggerLightImpact,
  triggerMediumImpact,
  triggerHeavyImpact,
  triggerSuccessNotification,
  triggerWarningNotification,
  triggerErrorNotification,
  triggerSelection,
  isHapticsSupported,
};
