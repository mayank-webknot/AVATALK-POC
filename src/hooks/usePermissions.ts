import {useCallback, useState} from 'react';
import {
  Permission,
  PERMISSIONS,
  RESULTS,
  check,
  openSettings,
  request,
} from 'react-native-permissions';
import {Platform} from 'react-native';

type PermissionKey = 'camera' | 'microphone' | 'bluetooth';

type PermissionState = Record<PermissionKey, boolean>;

const getPermissionList = (): Permission[] => {
  if (Platform.OS === 'ios') {
    return [PERMISSIONS.IOS.CAMERA, PERMISSIONS.IOS.MICROPHONE];
  }

  const base = [PERMISSIONS.ANDROID.CAMERA, PERMISSIONS.ANDROID.RECORD_AUDIO];
  if (Platform.Version >= 31) {
    base.push(PERMISSIONS.ANDROID.BLUETOOTH_CONNECT);
  }
  return base;
};

const mapToKey = (permission: Permission): PermissionKey => {
  if (permission.includes('CAMERA')) {
    return 'camera';
  }
  if (permission.includes('MICROPHONE') || permission.includes('RECORD_AUDIO')) {
    return 'microphone';
  }
  return 'bluetooth';
};

export const usePermissions = () => {
  const [status, setStatus] = useState<PermissionState>({
    camera: false,
    microphone: false,
    bluetooth: false,
  });
  const [denied, setDenied] = useState(false);

  const requestPermissions = useCallback(async () => {
    const permissions = getPermissionList();
    const state: PermissionState = {
      camera: false,
      microphone: false,
      bluetooth: false,
    };
    let allGranted = true;

    for (const perm of permissions) {
      const existing = await check(perm);
      if (existing === RESULTS.GRANTED) {
        state[mapToKey(perm)] = true;
        continue;
      }

      const result = await request(perm);
      const granted = result === RESULTS.GRANTED;
      state[mapToKey(perm)] = granted;
      if (!granted) {
        allGranted = false;
      }
    }

    setStatus(state);
    setDenied(!allGranted);

    return allGranted;
  }, []);

  const openAppSettings = useCallback(() => {
    openSettings().catch(() => undefined);
  }, []);

  return {
    status,
    denied,
    requestPermissions,
    openSettings: openAppSettings,
  };
};

