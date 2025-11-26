import {Platform, Alert} from 'react-native';

/**
 * Detect if running on iOS Simulator
 * iOS Simulator has limited audio capabilities and can cause AudioUnit crashes
 */
export const isIOSSimulator = (): boolean => {
  // On iOS Simulator, we can use a heuristic detection
  // Note: This is not 100% reliable, but good enough for warning users
  return Platform.OS === 'ios' && __DEV__;
};

/**
 * Show warning for iOS Simulator audio issues
 */
export const showSimulatorWarning = (): void => {
  if (isIOSSimulator()) {
    console.warn(
      '⚠️ [AudioConfig] Running on iOS Simulator\n' +
      'Audio initialization may fail or be unstable.\n' +
      'For best results, test on a real iOS device.'
    );
    
    // Optional: Show alert to user
    // Alert.alert(
    //   'iOS Simulator Detected',
    //   'Audio may be unstable on the simulator. For best results, test on a real device.',
    //   [{text: 'OK'}]
    // );
  }
};

/**
 * Add delay before audio initialization
 * Helps prevent AudioUnit timeout on iOS Simulator
 */
export const delayForAudioInit = async (): Promise<void> => {
  if (Platform.OS === 'ios') {
    // iOS Simulator needs longer delay for audio system to be ready
    const delayMs = isIOSSimulator() ? 1500 : 200;  // Increased to 1.5s for Simulator
    console.log(`[AudioConfig] Adding ${delayMs}ms delay for iOS audio initialization...`);
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }
};

/**
 * Log audio configuration for debugging
 */
export const logAudioConfig = (): void => {
  console.log('[AudioConfig] Platform:', Platform.OS);
  console.log('[AudioConfig] iOS Simulator:', isIOSSimulator());
  console.log('[AudioConfig] DEV mode:', __DEV__);
};
