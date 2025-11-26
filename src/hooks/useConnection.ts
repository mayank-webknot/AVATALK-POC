import {useCallback, useContext, useState} from 'react';
import Config from 'react-native-config';

import {LiveKitContext} from '../context/LiveKitContext';
import {
  generateLiveKitToken,
  generateRoomName,
} from '../services/livekitToken';

export const useConnection = () => {
  const {setConnection, reset, ...settings} = useContext(LiveKitContext);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const connect = useCallback(
    async (roomNameOrEmpty?: string, participantName?: string) => {
      setIsLoading(true);
      setError(null);

      try {
        // Use provided room name or generate one
        const roomName = roomNameOrEmpty?.trim() || generateRoomName();
        const name = participantName || `User-${Date.now()}`;

        // Generate token from backend API (Production POST endpoint)
        // Backend POST /api/livekit/token returns: { token, wsUrl, roomName, expiresIn }
        console.log('useConnection: Generating token...', { 
          roomName, 
          participantName: name 
        });
        
        const tokenData = await generateLiveKitToken({
          roomName,
          participantName: name,
          participantIdentity: name,
        });

        console.log('useConnection: Token received, setting connection...', {
          hasToken: !!tokenData.token,
          wsUrl: tokenData.wsUrl,
          roomName: tokenData.roomName,
          expiresIn: tokenData.expiresIn,
        });

        // Use values from backend response (backend returns everything we need)
        setConnection({
          // token: tokenData.token,
          token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1lIjoiSm9obiBEb2UiLCJtZXRhZGF0YSI6InVzZXJfdHlwZTpwYXJ0aWNpcGFudCIsInZpZGVvIjp7InJvb21DcmVhdGUiOmZhbHNlLCJyb29tQWRtaW4iOmZhbHNlLCJyb29tSm9pbiI6dHJ1ZSwicm9vbSI6Im1lZXRpbmctcm9vbS0xNSIsImNhblB1Ymxpc2giOnRydWUsImNhblN1YnNjcmliZSI6dHJ1ZSwiY2FuUHVibGlzaERhdGEiOnRydWV9LCJzdWIiOiJ1c2VyMTIzIiwiaXNzIjoiQVBJSk1jYkw3ZTd6UW1XIiwibmJmIjoxNzY0MTQxNTA1LCJleHAiOjE3NjQxNjMxMDV9.vJqwGcCbbzsTAFnWqxM0IPZA0wbJGqlyiK4PYGergqM",
          // wsUrl: tokenData.wsUrl,
          wsUrl: "wss://test-vyj6hdj1.livekit.cloud",
          // roomName: tokenData.roomName,
          shouldConnect: true,
        });

        console.log('useConnection: Connection settings updated');
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to connect');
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

