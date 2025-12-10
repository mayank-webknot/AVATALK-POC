import { useCallback, useContext, useState } from 'react';

import { LiveKitContext } from '../context/LiveKitContext';

export const useConnection = () => {
  const { setConnection, reset, ...settings } = useContext(LiveKitContext);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const connect = useCallback(
    async (roomNameOrEmpty?: string, participantName?: string) => {
      setIsLoading(true);
      setError(null);

      try {
        // 🔒 HARDCODED CONFIGURATION - No backend API call
        // Token is pre-generated and locked to specific room
        const HARDCODED_TOKEN =
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1lIjoiSm9obiBEb2UiLCJtZXRhZGF0YSI6InVzZXJfdHlwZTpwYXJ0aWNpcGFudCIsInZpZGVvIjp7InJvb21DcmVhdGUiOmZhbHNlLCJyb29tQWRtaW4iOmZhbHNlLCJyb29tSm9pbiI6dHJ1ZSwicm9vbSI6Im1lZXRpbmctcm9vbS04NDY4NzU2NDUzNDY3OCIsImNhblB1Ymxpc2giOnRydWUsImNhblN1YnNjcmliZSI6dHJ1ZSwiY2FuUHVibGlzaERhdGEiOnRydWV9LCJzdWIiOiJ1c2VyMTIzIiwiaXNzIjoiQVBJSk1jYkw3ZTd6UW1XIiwibmJmIjoxNzY1MzY5OTA3LCJleHAiOjE3NjUzOTE1MDd9.BQO0CUwpLC-LKAN34ysoSglBlNCVyaxBfNWW4YUY88U';
        const HARDCODED_WS_URL = 'wss://test-vyj6hdj1.livekit.cloud';
        const HARDCODED_ROOM_NAME = 'test-room-9876543';

        console.log('useConnection: Using hardcoded configuration', {
          roomName: HARDCODED_ROOM_NAME,
          wsUrl: HARDCODED_WS_URL,
          tokenExpiry: 'Nov 28, 2025 ~18:18 PM IST',
        });

        // Set connection with hardcoded values
        setConnection({
          token: HARDCODED_TOKEN,
          wsUrl: HARDCODED_WS_URL,
          roomName: HARDCODED_ROOM_NAME,
          shouldConnect: true,
        });

        console.log('useConnection: Connection settings updated (hardcoded)');
      } catch (err) {
        const error =
          err instanceof Error ? err : new Error('Failed to connect');
        setError(error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [setConnection],
  );

  const disconnect = useCallback(() => {
    reset();
  }, [reset]);

  return {
    connect,
    disconnect,
    isLoading,
    error,
    settings,
  };
};
