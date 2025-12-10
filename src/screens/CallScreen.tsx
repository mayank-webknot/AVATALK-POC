import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import {
  LiveKitRoom,
  useRoomContext,
  useLocalParticipant,
  useTracks,
} from '@livekit/react-native';
import { Track, RoomEvent } from 'livekit-client';
import { tw } from 'react-native-tailwindcss';

import { ErrorBanner } from '../components/ErrorBanner';
import { CallRoomContent } from '../components/CallRoomContent';
import { useConnection } from '../hooks/useConnection';
import { colors } from '../theme/colors';

export const CallScreen: React.FC = () => {
  const { disconnect, settings } = useConnection();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [hasConnected, setHasConnected] = useState(false);
  const [enableAudio, setEnableAudio] = useState(true); // Start with audio enabled
  const [enableVideo, setEnableVideo] = useState(false);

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
      serverUrl: 'wss://test-vyj6hdj1.livekit.cloud',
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
      // Reset media state
      setEnableAudio(false);
      setEnableVideo(false);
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

  // Cleanup on unmount
  useEffect(
    () => () => {
      console.log('CallScreen: Unmounting, cleaning up...');
      disconnect();
    },
    [disconnect],
  );

  // Gradual media enable to prevent iOS crash
  // Audio already enabled on mount, delay video only
  const handleConnected = useCallback(() => {
    console.log('LiveKit: Successfully connected!');
    setHasConnected(true);
    setErrorMessage(null);

    console.log('📢 [Audio Flow] 🎙️ STEP 0: Audio capture initiated');
    console.log(
      '📢 [Audio Flow] Location: LiveKitRoom component with audio={true}',
    );
    console.log(
      '📢 [Audio Flow] Device: Native microphone via @livekit/react-native-webrtc',
    );
    console.log(
      '📢 [Audio Flow] Next: Audio track will be published automatically',
    );

    // Enable video after 3 seconds to prevent crash (increased from 2s)
    // iOS Simulator AudioUnit is unstable, needs more time to stabilize
    setTimeout(() => {
      console.log('📹 [CallScreen] Enabling video...');
      setEnableVideo(true);
    }, 3000);
  }, []);

  // Component to monitor user audio being sent to backend (inside LiveKitRoom)
  // Only logs when user is ACTUALLY speaking, not on state changes
  const AudioTransmissionMonitor: React.FC = () => {
    const room = useRoomContext();
    const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
    const audioTracks = useTracks([Track.Source.Microphone], {
      onlySubscribed: false,
    });

    // Find only LOCAL audio track (user's microphone)
    const localAudioTrack = useMemo(
      () =>
        audioTracks.find(
          track =>
            track.participant.sid === localParticipant?.sid ||
            track.participant.isLocal,
        ),
      [audioTracks, localParticipant?.sid],
    );

    // Track if audio is being sent (based on track state)
    const [wasSpeaking, setWasSpeaking] = useState(false);

    // Monitor microphone enabled state and track muted state
    useEffect(() => {
      if (!localAudioTrack) {
        console.log('🎤 [Audio → Backend] ❌ No local audio track found');
        return;
      }

      const publication = localAudioTrack.publication;
      const trackIsMuted = publication?.isMuted;
      const isPublished = !!publication;

      console.log('🎤 [Audio → Backend] 📊 Microphone Status:', {
        isMicrophoneEnabled,
        trackIsMuted,
        isPublished,
        trackSid: publication?.trackSid,
        status:
          isMicrophoneEnabled && !trackIsMuted && isPublished
            ? '✅ READY - Speak to send audio'
            : isMicrophoneEnabled && trackIsMuted
            ? '🔇 MUTED - Click Unmute Mic button'
            : !isMicrophoneEnabled
            ? '🔇 DISABLED - Enable microphone'
            : '❌ NOT PUBLISHED',
      });
    }, [
      localAudioTrack,
      isMicrophoneEnabled,
      localAudioTrack?.publication?.isMuted,
    ]);

    // Monitor when audio track is published (one-time event)
    // This is where audio capture starts and streaming begins
    useEffect(() => {
      if (!room || !localParticipant) return;

      const handleTrackPublished = (publication: any, participant: any) => {
        const isLocal =
          participant.sid === localParticipant.sid || participant.isLocal;

        if (publication.kind === 'audio' && isLocal) {
          console.log('🎤 [Audio Flow] ✅ STEP 1: Audio track PUBLISHED', {
            trackSid: publication.trackSid,
            isMuted: publication.isMuted,
            source: publication.source,
            participantSid: participant.sid,
            note: 'Audio capture started from device microphone',
          });

          if (!publication.isMuted) {
            console.log(
              '🎤 [Audio Flow] 📡 STEP 2: Audio is being streamed via WebRTC to backend',
              {
                trackSid: publication.trackSid,
                note: 'WebRTC handles actual audio streaming (not WebSocket)',
                note2: 'WebSocket is only used for signaling/control',
                status: '✅ STREAMING ACTIVE',
              },
            );
          } else {
            console.log(
              '🎤 [Audio Flow] ⚠️ Audio track published but MUTED - not streaming',
              {
                trackSid: publication.trackSid,
                action: 'Unmute microphone to start streaming',
              },
            );
          }
        }
      };

      const handleTrackUnpublished = (publication: any, participant: any) => {
        const isLocal =
          participant.sid === localParticipant.sid || participant.isLocal;

        if (publication.kind === 'audio' && isLocal) {
          console.log(
            '🎤 [Audio Flow] ❌ Audio track UNPUBLISHED - streaming stopped',
            {
              trackSid: publication.trackSid,
            },
          );
        }
      };

      room.on(RoomEvent.TrackPublished, handleTrackPublished);
      room.on(RoomEvent.TrackUnpublished, handleTrackUnpublished);
      return () => {
        room.off(RoomEvent.TrackPublished, handleTrackPublished);
        room.off(RoomEvent.TrackUnpublished, handleTrackUnpublished);
      };
    }, [room, localParticipant]);

    // Monitor audio transmission status directly from track state
    // Note: ActiveSpeakersChanged doesn't always include local participant
    // So we monitor track state instead - if track is published and unmuted, audio IS being sent
    useEffect(() => {
      if (!localAudioTrack?.publication) return;

      const publication = localAudioTrack.publication;
      const isMuted = publication?.isMuted;
      const isPublished = !!publication;

      // If track is published and unmuted, audio is being streamed to backend
      if (isPublished && !isMuted) {
        if (!wasSpeaking) {
          console.log(
            '🎤 [Audio → Backend] ✅ Audio IS being sent to backend',
            {
              trackSid: publication.trackSid,
              isMuted: false,
              isPublished: true,
              note: 'Track is published and unmuted = audio is streaming',
            },
          );
          setWasSpeaking(true);
        }
      } else {
        if (wasSpeaking) {
          console.log(
            '🎤 [Audio → Backend] ❌ Audio is NOT being sent to backend',
            {
              reason: isMuted ? 'Microphone is muted' : 'Track not published',
              trackSid: publication?.trackSid,
            },
          );
          setWasSpeaking(false);
        }
      }
    }, [localAudioTrack, wasSpeaking]);

    // Log initial track state (only when track is first created or changes)
    const trackSid = localAudioTrack?.publication?.trackSid;
    useEffect(() => {
      if (!localAudioTrack || !trackSid) {
        // Only log if we previously had a track (to avoid spam on initial mount)
        return;
      }

      const publication = localAudioTrack.publication;
      const isMuted = publication?.isMuted;
      const isPublished = !!publication;

      if (isPublished && !isMuted) {
        console.log(
          '🎤 [Audio → Backend] ✅ Audio track ready - waiting for you to speak...',
          {
            trackSid: publication.trackSid,
          },
        );
      } else if (isPublished && isMuted) {
        console.log(
          '🎤 [Audio → Backend] 🔇 Microphone is MUTED - unmute to send audio',
        );
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [trackSid]); // Only log when trackSid changes (track is created/recreated)

    return null; // This component only logs, doesn't render
  };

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
          audio={
            enableAudio
              ? {
                  echoCancellation: true,
                  noiseSuppression: true,
                  autoGainControl: true,
                }
              : true
          } // ✅ Explicit AudioCaptureOptions object
          video={enableVideo}
          token={roomConfig.token}
          serverUrl={roomConfig.serverUrl}
          connect={settings.shouldConnect}
          onConnected={handleConnected}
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
            // Audio publishing options - CRITICAL for audio streaming to backend
            audioCaptureDefaults: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          }}
        >
          <AudioTransmissionMonitor />
          <CallRoomContent onDisconnect={disconnect} />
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
    justifyContent: 'center',
    alignItems: 'center',
  },
});
