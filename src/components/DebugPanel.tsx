import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View, ScrollView, Pressable} from 'react-native';
import {useRoomContext, useTracks} from '@livekit/react-native';
import {Track, RoomEvent} from 'livekit-client';

import {colors} from '../theme/colors';

interface DebugPanelProps {
  visible?: boolean;
  onClose?: () => void;
}

/**
 * Debug panel to show LiveKit room state, tracks, and participants
 * Useful for debugging agent video/audio integration
 */
export const DebugPanel: React.FC<DebugPanelProps> = ({
  visible = true,
  onClose,
}) => {
  const room = useRoomContext();
  const [lastEvent, setLastEvent] = useState<string>('');
  const [eventLog, setEventLog] = useState<string[]>([]);

  // Get all tracks
  const videoTracks = useTracks([Track.Source.Camera], {
    onlySubscribed: false,
  });
  const audioTracks = useTracks([Track.Source.Microphone], {
    onlySubscribed: false,
  });

  // Log room events
  useEffect(() => {
    if (!room) return;

    const logEvent = (eventName: string, data?: any) => {
      const timestamp = new Date().toLocaleTimeString();
      const message = `[${timestamp}] ${eventName}${data ? `: ${JSON.stringify(data, null, 2)}` : ''}`;
      console.log(`[DebugPanel] ${message}`);
      setLastEvent(message);
      setEventLog(prev => [...prev.slice(-9), message]); // Keep last 10 events
    };

    const handleTrackPublished = (pub: any, participant: any) => {
      logEvent('TrackPublished', {
        kind: pub.kind,
        source: pub.source,
        participant: participant.identity,
      });
    };

    const handleTrackSubscribed = (track: any, pub: any, participant: any) => {
      logEvent('TrackSubscribed', {
        kind: track.kind,
        source: pub.source,
        participant: participant.identity,
      });
    };

    const handleTrackUnsubscribed = (track: any, pub: any, participant: any) => {
      logEvent('TrackUnsubscribed', {
        kind: track.kind,
        participant: participant.identity,
      });
    };

    const handleParticipantConnected = (participant: any) => {
      logEvent('ParticipantConnected', {
        identity: participant.identity,
        name: participant.name,
      });
    };

    const handleParticipantDisconnected = (participant: any) => {
      logEvent('ParticipantDisconnected', {
        identity: participant.identity,
      });
    };

    const handleTranscriptionReceived = (segments: any, participant: any) => {
      logEvent('TranscriptionReceived', {
        text: segments.map((s: any) => s.text).join(' '),
        participant: participant?.identity,
      });
    };

    room.on(RoomEvent.TrackPublished, handleTrackPublished);
    room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);
    room.on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed);
    room.on(RoomEvent.ParticipantConnected, handleParticipantConnected);
    room.on(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
    room.on(RoomEvent.TranscriptionReceived, handleTranscriptionReceived);

    return () => {
      room.off(RoomEvent.TrackPublished, handleTrackPublished);
      room.off(RoomEvent.TrackSubscribed, handleTrackSubscribed);
      room.off(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed);
      room.off(RoomEvent.ParticipantConnected, handleParticipantConnected);
      room.off(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
      room.off(RoomEvent.TranscriptionReceived, handleTranscriptionReceived);
    };
  }, [room]);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.panel}>
        <View style={styles.header}>
          <Text style={styles.title}>🐛 Debug Panel</Text>
          {onClose && (
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </Pressable>
          )}
        </View>

        <ScrollView style={styles.content}>
          {/* Room State */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Room State</Text>
            <Text style={styles.info}>State: {room?.state || 'disconnected'}</Text>
            <Text style={styles.info}>Name: {room?.name || 'N/A'}</Text>
            <Text style={styles.info}>
              Participants: {(room?.remoteParticipants?.size || 0) + 1}
            </Text>
          </View>

          {/* Local Participant */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Local Participant</Text>
            <Text style={styles.info}>
              Identity: {room?.localParticipant?.identity || 'N/A'}
            </Text>
            <Text style={styles.info}>
              Name: {room?.localParticipant?.name || 'N/A'}
            </Text>
            <Text style={styles.info}>
              SID: {room?.localParticipant?.sid || 'N/A'}
            </Text>
          </View>

          {/* Video Tracks */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Video Tracks ({videoTracks.length})
            </Text>
            {videoTracks.map((track, idx) => (
              <View key={track.participant.sid} style={styles.trackInfo}>
                <Text style={styles.trackLabel}>Track {idx + 1}:</Text>
                <Text style={styles.info}>
                  Participant: {track.participant.identity}
                </Text>
                <Text style={styles.info}>
                  Subscribed: {track.publication?.isSubscribed ? '✅' : '❌'}
                </Text>
                <Text style={styles.info}>
                  Muted: {track.publication?.isMuted ? '🔇' : '🔊'}
                </Text>
                <Text style={styles.info}>
                  Enabled: {track.publication?.track?.isEnabled ? '✅' : '❌'}
                </Text>
              </View>
            ))}
            {videoTracks.length === 0 && (
              <Text style={styles.infoSecondary}>No video tracks</Text>
            )}
          </View>

          {/* Audio Tracks */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Audio Tracks ({audioTracks.length})
            </Text>
            {audioTracks.map((track, idx) => (
              <View key={track.participant.sid} style={styles.trackInfo}>
                <Text style={styles.trackLabel}>Track {idx + 1}:</Text>
                <Text style={styles.info}>
                  Participant: {track.participant.identity}
                </Text>
                <Text style={styles.info}>
                  Subscribed: {track.publication?.isSubscribed ? '✅' : '❌'}
                </Text>
                <Text style={styles.info}>
                  Muted: {track.publication?.isMuted ? '🔇' : '🔊'}
                </Text>
              </View>
            ))}
            {audioTracks.length === 0 && (
              <Text style={styles.infoSecondary}>No audio tracks</Text>
            )}
          </View>

          {/* Event Log */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Events</Text>
            {eventLog.length === 0 ? (
              <Text style={styles.infoSecondary}>No events yet</Text>
            ) : (
              eventLog.map((event, idx) => (
                <Text key={idx} style={styles.eventText}>
                  {event}
                </Text>
              ))
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  panel: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.primary,
  },
  title: {
    color: colors.onPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    color: colors.onPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  trackInfo: {
    marginBottom: 12,
    paddingLeft: 8,
  },
  trackLabel: {
    color: colors.onSurface,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  info: {
    color: colors.onSurface,
    fontSize: 13,
    marginBottom: 2,
  },
  infoSecondary: {
    color: colors.onSurfaceSecondary,
    fontSize: 13,
    fontStyle: 'italic',
  },
  eventText: {
    color: colors.onSurfaceSecondary,
    fontSize: 11,
    fontFamily: 'monospace',
    marginBottom: 4,
  },
});

