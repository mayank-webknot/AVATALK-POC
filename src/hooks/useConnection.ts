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
          token: tokenData.token,
          wsUrl: tokenData.wsUrl,
          roomName: tokenData.roomName,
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

