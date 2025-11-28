import {useCallback, useContext, useState} from 'react';

import {LiveKitContext} from '../context/LiveKitContext';

export const useConnection = () => {
  const {setConnection, reset, ...settings} = useContext(LiveKitContext);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const connect = useCallback(
    async (roomNameOrEmpty?: string, participantName?: string) => {
      setIsLoading(true);
      setError(null);

      try {
        // 🔒 HARDCODED CONFIGURATION - No backend API call
        // Token is pre-generated and locked to specific room
        const HARDCODED_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1lIjoiRnJvbnRlbmQgVXNlciIsInZpZGVvIjp7InJvb21Kb2luIjp0cnVlLCJyb29tIjoidGVzdC1yb29tIiwiY2FuUHVibGlzaCI6dHJ1ZSwiY2FuU3Vic2NyaWJlIjp0cnVlLCJjYW5QdWJsaXNoRGF0YSI6dHJ1ZX0sInN1YiI6ImZyb250ZW5kLXVzZXItMTIzIiwiaXNzIjoiQVBJSk1jYkw3ZTd6UW1XIiwibmJmIjoxNzY0MzE2MzEwLCJleHAiOjE3NjQzMzc5MTB9.ttFaIyHapHGf1IDdqpufcaVvDiRrRtPHvuGjLWOFkLU";
        const HARDCODED_WS_URL = "wss://test-vyj6hdj1.livekit.cloud";
        const HARDCODED_ROOM_NAME = "test-room"; 
        
        console.log('useConnection: Using hardcoded configuration', { 
          roomName: HARDCODED_ROOM_NAME,
          wsUrl: HARDCODED_WS_URL,
          tokenExpiry: 'Nov 28, 2025 ~18:18 PM IST'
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

