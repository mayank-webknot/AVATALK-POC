import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View, Pressable } from 'react-native';
import { LiveKitRoom } from '@livekit/react-native';
import { tw } from 'react-native-tailwindcss';
import { useNavigation } from '@react-navigation/native';

import { ErrorBanner } from '../components/ErrorBanner';
import { MicButton } from '../components/MicButton';
import { SelfView } from '../components/SelfView';
import { useConnection } from '../hooks/useConnection';
import { colors } from '../theme/colors';

export const CallScreen: React.FC = () => {
  const navigation = useNavigation();
  const { disconnect, settings } = useConnection();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [hasConnected, setHasConnected] = useState(false);

  // Log settings whenever they change
  useEffect(() => {
    console.log('CallScreen: Settings updated', {
      hasToken: !!settings.token,
      hasWsUrl: !!settings.wsUrl,
      roomName: settings.roomName,
      shouldConnect: settings.shouldConnect,
    });

    // Only mark as ready when we have all required values
    if (settings.token && settings.wsUrl && settings.shouldConnect) {
      console.log('CallScreen: All settings available, ready to connect');
      setIsReady(true);
    } else {
      console.warn('CallScreen: Waiting for settings...', {
        hasToken: !!settings.token,
        hasWsUrl: !!settings.wsUrl,
        shouldConnect: settings.shouldConnect,
      });
      setIsReady(false);
    }
  }, [
    settings.token,
    settings.wsUrl,
    settings.roomName,
    settings.shouldConnect,
  ]);

  const roomConfig = useMemo(() => {
    // Debug logging
    console.log('LiveKit Room Config:', {
      serverUrl: settings.wsUrl,
      token: settings.token
        ? `${settings.token.substring(0, 20)}...`
        : 'missing',
      roomName: settings.roomName,
      shouldConnect: settings.shouldConnect,
    });

    // Don't try to connect if we don't have required values
    if (!settings.token || !settings.wsUrl) {
      console.warn('CallScreen: Missing token or wsUrl, cannot connect', {
        hasToken: !!settings.token,
        hasWsUrl: !!settings.wsUrl,
      });
    }

    return {
      serverUrl: settings.wsUrl,
      token: settings.token,
    };
  }, [
    settings.token,
    settings.wsUrl,
    settings.roomName,
    settings.shouldConnect,
  ]);

  const handleDisconnected = useCallback(
    (reason?: string) => {
      console.log('LiveKit: Disconnected', { reason, hasConnected });
      // Only reset state if we had successfully connected before
      // If we never connected (connection failed), keep the state for retry
      if (!hasConnected) {
        console.log(
          'LiveKit: Disconnected before successful connection, keeping state for retry',
        );
        return; // Don't reset, allow user to retry
      }
      // Only reset on intentional disconnect after successful connection
      console.log(
        'LiveKit: Intentional disconnect after connection, resetting state',
      );
      setHasConnected(false);
      disconnect();
    },
    [disconnect, hasConnected],
  );

  const handleError = useCallback((error: Error) => {
    // Better error logging
    const errorDetails = {
      message: error.message,
      name: error.name,
      stack: error.stack,
      // Try to extract more details if available
      ...(error as any),
    };

    console.error('LiveKit Connection Error:', errorDetails);

    // Format error message for display
    let displayMessage = error.message;
    if (error.message.includes('[object Object]')) {
      // Check for specific WebSocket errors
      if (errorDetails.reasonName === 'ServerUnreachable') {
        displayMessage =
          'Cannot reach LiveKit server. Check your network connection.';
      } else if (errorDetails.message?.includes('Sec-WebSocket-Accept')) {
        displayMessage =
          'WebSocket handshake failed. This may be a network or server configuration issue.';
      } else {
        displayMessage =
          'WebSocket connection failed. Check console for details.';
      }
    }

    setErrorMessage(displayMessage);

    // Don't disconnect on error - let user retry
    // Only disconnect on intentional leave
  }, []);

  useEffect(
    () => () => {
      disconnect();
    },
    [disconnect],
  );

  return (
    <SafeAreaView style={[tw.flex1, styles.container]}>
      <Text style={styles.header}>
        Room: {settings.roomName || 'Connecting...'}
      </Text>
      <ErrorBanner
        message={errorMessage}
        onRetry={() => setErrorMessage(null)}
      />
      {isReady && settings.token && settings.wsUrl ? (
        <LiveKitRoom
          audio
          video={false}
          token={roomConfig.token}
          serverUrl={roomConfig.serverUrl}
          connect={settings.shouldConnect}
          onConnected={() => {
            console.log('LiveKit: Successfully connected!');
            setHasConnected(true);
            setErrorMessage(null);
          }}
          onDisconnected={handleDisconnected}
          onError={handleError}
          options={{
            adaptiveStream: true,
            dynacast: true,
            // Video publishing options
            videoCaptureDefaults: {
              resolution: {
                width: 1280,
                height: 720,
                frameRate: 30,
              },
            },
            // Audio publishing options - prevent echo
            audioCaptureDefaults: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          }}
        >
          <View style={styles.room}>
            <View style={styles.preview}>
              <SelfView />
            </View>
            <View style={styles.controls}>
              <MicButton />
              <Pressable
                style={styles.endButton}
                onPress={() => {
                  disconnect();
                  navigation.goBack();
                }}
              >
                <Text style={styles.endButtonText}>End Chat</Text>
              </Pressable>
            </View>
          </View>
        </LiveKitRoom>
      ) : (
        <View style={styles.room}>
          <Text style={styles.header}>
            {settings.token && settings.wsUrl
              ? 'Preparing connection...'
              : 'Waiting for connection settings...'}
          </Text>
          <Text style={{ color: colors.onSurfaceSecondary, marginTop: 8 }}>
            {!settings.token && 'Token: Missing'}
            {!settings.wsUrl && ' | WebSocket URL: Missing'}
            {!settings.shouldConnect && ' | Should Connect: False'}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    paddingHorizontal: 16,
  },
  header: {
    color: colors.onSurface,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
  },
  room: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  preview: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controls: {
    alignItems: 'center',
    gap: 16,
    paddingBottom: 20,
  },
  endButton: {
    backgroundColor: colors.danger,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  endButtonText: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
});
