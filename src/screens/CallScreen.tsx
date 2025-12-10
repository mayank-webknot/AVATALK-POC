import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import {
  LiveKitRoom,
  useRoomContext,
  useTracks,
  useLocalParticipant,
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

    console.log('📢 [CallScreen] Audio already enabled on mount');

    // Enable video after 2 seconds to prevent crash
    setTimeout(() => {
      console.log('📹 [CallScreen] Enabling video...');
      setEnableVideo(true);
    }, 2000);
  }, []);

  // Audio monitoring component inside LiveKitRoom
  const AudioMonitor: React.FC = () => {
    const room = useRoomContext();
    const { localParticipant, isMicrophoneEnabled } = useLocalParticipant();
    const audioTracks = useTracks([Track.Source.Microphone], {
      onlySubscribed: false,
    });

    const localAudioTrack = useMemo(
      () =>
        audioTracks.find(
          track =>
            track.participant.sid === localParticipant?.sid ||
            track.participant.isLocal,
        ),
      [audioTracks, localParticipant?.sid],
    );

    // Log audio configuration with ALL tracks info
    useEffect(() => {
      const allTracksInfo = audioTracks.map(track => ({
        participantSid: track.participant.sid,
        participantIdentity: track.participant.identity,
        isLocal:
          track.participant.sid === localParticipant?.sid ||
          track.participant.isLocal,
        trackSid: track.publication?.trackSid,
        isMuted: track.publication?.isMuted,
      }));

      console.log('🎤 [CallScreen] Audio configuration:', {
        isMicrophoneEnabled,
        localParticipantSid: localParticipant?.sid,
        localParticipantIdentity: localParticipant?.identity,
        totalAudioTracks: audioTracks.length,
        localAudioTrackExists: !!localAudioTrack,
        allTracks: allTracksInfo,
      });
    }, [isMicrophoneEnabled, localParticipant, audioTracks, localAudioTrack]);

    // Monitor local audio track state
    useEffect(() => {
      if (localAudioTrack) {
        const publication = localAudioTrack.publication;
        const track = publication?.track;
        const participant = localAudioTrack.participant;

        // Double-check this is actually the local participant
        const isActuallyLocal =
          participant.sid === localParticipant?.sid || participant.isLocal;

        if (!isActuallyLocal) {
          console.warn(
            '🎤 [CallScreen] WARNING: Track marked as local but participant does not match!',
            {
              trackParticipantSid: participant.sid,
              trackParticipantIdentity: participant.identity,
              localParticipantSid: localParticipant?.sid,
            },
          );
          return;
        }

        console.log('🎤 [CallScreen] ✅ LOCAL audio track details:', {
          participantSid: participant.sid,
          participantIdentity: participant.identity,
          hasPublication: !!publication,
          isMuted: publication?.isMuted,
          isSubscribed: publication?.isSubscribed,
          trackKind: track?.kind,
          trackSid: publication?.trackSid,
          source: localAudioTrack.source,
        });

        // Monitor track state changes using LiveKit events
        if (track && 'addListener' in track) {
          const handleMuted = () => {
            console.log('🎤 [CallScreen] ✅ LOCAL audio track MUTED');
          };

          const handleUnmuted = () => {
            console.log('🎤 [CallScreen] ✅ LOCAL audio track UNMUTED');
          };

          track.addListener('muted', handleMuted);
          track.addListener('unmuted', handleUnmuted);

          return () => {
            if ('removeListener' in track) {
              track.removeListener('muted', handleMuted);
              track.removeListener('unmuted', handleUnmuted);
            }
          };
        }
      } else {
        console.log('🎤 [CallScreen] ❌ No LOCAL audio track found');
        console.log('🎤 [CallScreen] Available audio tracks:', {
          total: audioTracks.length,
          tracks: audioTracks.map(t => ({
            participantSid: t.participant.sid,
            participantIdentity: t.participant.identity,
            isLocal: t.participant.sid === localParticipant?.sid,
          })),
        });
      }
    }, [localAudioTrack, audioTracks, localParticipant]);

    // Monitor room events for audio track publishing
    useEffect(() => {
      if (!room) return;

      const handleTrackPublished = (publication: any, participant: any) => {
        if (publication.kind === 'audio') {
          const isLocal =
            participant.sid === localParticipant?.sid || participant.isLocal;

          if (isLocal) {
            console.log('🎤 [CallScreen] ✅ LOCAL audio track PUBLISHED:', {
              trackSid: publication.trackSid,
              source: publication.source,
              muted: publication.isMuted,
              participantSid: participant.sid,
              participantIdentity: participant.identity,
            });
          } else {
            console.log(
              '🎤 [CallScreen] 🔴 REMOTE audio track published (ignoring):',
              {
                trackSid: publication.trackSid,
                participantSid: participant.sid,
                participantIdentity: participant.identity,
              },
            );
          }
        }
      };

      const handleTrackSubscribed = (
        track: any,
        publication: any,
        participant: any,
      ) => {
        if (track.kind === 'audio') {
          const isLocal =
            participant.sid === localParticipant?.sid || participant.isLocal;

          if (isLocal) {
            console.log('🎤 [CallScreen] ✅ LOCAL audio track SUBSCRIBED:', {
              trackSid: publication.trackSid,
              muted: publication.isMuted,
              participantSid: participant.sid,
              participantIdentity: participant.identity,
            });
          } else {
            console.log(
              '🎤 [CallScreen] 🔴 REMOTE audio track subscribed (ignoring):',
              {
                trackSid: publication.trackSid,
                participantSid: participant.sid,
                participantIdentity: participant.identity,
              },
            );
          }
        }
      };

      room.on(RoomEvent.TrackPublished, handleTrackPublished);
      room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);

      return () => {
        room.off(RoomEvent.TrackPublished, handleTrackPublished);
        room.off(RoomEvent.TrackSubscribed, handleTrackSubscribed);
      };
    }, [room, localParticipant]);

    // Monitor audio track state periodically
    useEffect(() => {
      if (!localAudioTrack?.publication) {
        console.log(
          '🎤 [CallScreen] ❌ No LOCAL audio track for periodic monitoring',
        );
        return;
      }

      const publication = localAudioTrack.publication;
      const participant = localAudioTrack.participant;

      // Verify it's actually local
      const isActuallyLocal =
        participant.sid === localParticipant?.sid || participant.isLocal;

      if (!isActuallyLocal) {
        console.warn(
          '🎤 [CallScreen] WARNING: Periodic check on non-local track!',
        );
        return;
      }

      const interval = setInterval(() => {
        console.log('🎤 [CallScreen] ✅ LOCAL audio track periodic check:', {
          participantSid: participant.sid,
          participantIdentity: participant.identity,
          isMuted: publication.isMuted,
          isSubscribed: publication.isSubscribed,
          hasTrack: !!publication.track,
          trackSid: publication.trackSid,
        });
      }, 3000); // Every 3 seconds

      return () => clearInterval(interval);
    }, [localAudioTrack, localParticipant]);

    return null; // This component only logs, doesn't render
  };

  return (
    <SafeAreaView style={[tw.flex1, styles.container]}>
      <ErrorBanner
        message={errorMessage}
        onRetry={() => setErrorMessage(null)}
      />
      {isReady && settings.token && settings.wsUrl ? (
        <LiveKitRoom
          audio={enableAudio}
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
            // Audio publishing options - prevent echo
            audioCaptureDefaults: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          }}
        >
          <AudioMonitor />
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
