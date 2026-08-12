/**
 * Haptic feedback & vibration management module.
 * Acts as the 'back-end' controller for tactile sensations in the application.
 */

const VIBRATION_STORAGE_KEY = 'nb_vibrations_enabled';

/**
 * Checks if vibrations are enabled. Defaults to true if not set.
 */
export function isVibrationEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  const value = localStorage.getItem(VIBRATION_STORAGE_KEY);
  return value === null ? true : value === 'true';
}

/**
 * Enables or disables vibrations. Stores state persistently.
 */
export function setVibrationEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(VIBRATION_STORAGE_KEY, String(enabled));
}

/**
 * Triggers a vibration pattern based on intensity if vibrations are enabled.
 * Safely handles environments where navigator.vibrate is unsupported or restricted (e.g. iframes).
 */
export function triggerVibration(type: 'light' | 'medium' | 'heavy'): boolean {
  if (!isVibrationEnabled()) {
    console.log(`[Haptics] Vibration of type "${type}" skipped because vibrations are disabled.`);
    return false;
  }

  if (typeof window === 'undefined' || !navigator.vibrate) {
    console.log(`[Haptics] navigator.vibrate is not supported on this browser/device.`);
    return false;
  }

  // Determine vibration duration in milliseconds
  let duration = 0;
  switch (type) {
    case 'light':
      duration = 15;
      break;
    case 'medium':
      duration = 35;
      break;
    case 'heavy':
      duration = 75;
      break;
  }

  try {
    const success = navigator.vibrate(duration);
    console.log(`[Haptics] Triggered physical vibration: ${duration}ms (success: ${success})`);
    return success;
  } catch (err) {
    console.warn('[Haptics] Failed to trigger vibration. This is common when running inside restricted sandboxed iframes:', err);
    return false;
  }
}
