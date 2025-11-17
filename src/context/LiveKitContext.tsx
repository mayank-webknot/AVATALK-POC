import React, {createContext, useCallback, useMemo, useState} from 'react';

import type {LiveKitContextShape, LiveKitSettings} from '../types/livekit';

const defaultState: LiveKitSettings = {
  wsUrl: '',
  token: '',
  roomName: undefined,
  shouldConnect: false,
};

export const LiveKitContext = createContext<LiveKitContextShape>({
  ...defaultState,
  setConnection: () => undefined,
  reset: () => undefined,
});

interface Props {
  children: React.ReactNode;
}

export const LiveKitProvider: React.FC<Props> = ({children}) => {
  const [settings, setSettings] = useState<LiveKitSettings>(defaultState);

  const setConnection = useCallback(
    (cfg: Partial<LiveKitSettings>) => {
      console.log('LiveKitContext: setConnection called with:', {
        hasToken: !!cfg.token,
        hasWsUrl: !!cfg.wsUrl,
        roomName: cfg.roomName,
        shouldConnect: cfg.shouldConnect,
      });
      setSettings(prev => {
        const newSettings = {...prev, ...cfg};
        console.log('LiveKitContext: State updated to:', {
          hasToken: !!newSettings.token,
          hasWsUrl: !!newSettings.wsUrl,
          roomName: newSettings.roomName,
          shouldConnect: newSettings.shouldConnect,
        });
        return newSettings;
      });
    },
    [],
  );

  const reset = useCallback(() => {
    setSettings(defaultState);
  }, []);

  const value = useMemo(
    () => ({
      ...settings,
      setConnection,
      reset,
    }),
    [reset, setConnection, settings],
  );

  return (
    <LiveKitContext.Provider value={value}>{children}</LiveKitContext.Provider>
  );
};

