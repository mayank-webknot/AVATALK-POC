import React, { useMemo, useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useLocalParticipant, useTracks } from '@livekit/react-native';
import { Track } from 'livekit-client';
import { tw } from 'react-native-tailwindcss';

import { colors } from '../theme/colors';

export const MicButton: React.FC = () => {
  const { isMicrophoneEnabled, localParticipant } = useLocalParticipant();

  // Get local audio tracks to monitor recording state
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

  const isMuted = useMemo(() => !isMicrophoneEnabled, [isMicrophoneEnabled]);

  // Log microphone state changes
  useEffect(() => {
    console.log('🎤 [MicButton] Microphone state changed:', {
      isMicrophoneEnabled,
      isMuted,
      hasLocalParticipant: !!localParticipant,
      participantSid: localParticipant?.sid,
    });
  }, [isMicrophoneEnabled, isMuted, localParticipant]);

  // Log audio track state - ONLY LOCAL TRACKS
  useEffect(() => {
    if (localAudioTrack) {
      const participant = localAudioTrack.participant;
      const publication = localAudioTrack.publication;

      // Verify this is actually the local participant
      const isActuallyLocal =
        participant.sid === localParticipant?.sid || participant.isLocal;

      if (!isActuallyLocal) {
        console.warn(
          '🎤 [MicButton] WARNING: Track marked as local but participant does not match!',
          {
            trackParticipantSid: participant.sid,
            trackParticipantIdentity: participant.identity,
            localParticipantSid: localParticipant?.sid,
          },
        );
        return;
      }

      console.log('🎤 [MicButton] ✅ LOCAL audio track state:', {
        participantSid: participant.sid,
        participantIdentity: participant.identity,
        hasPublication: !!publication,
        isMuted: publication?.isMuted,
        isSubscribed: publication?.isSubscribed,
        trackSid: publication?.trackSid,
        source: localAudioTrack.source,
      });
    } else {
      console.log('🎤 [MicButton] ❌ No LOCAL audio track found');
      console.log('🎤 [MicButton] Available audio tracks:', {
        total: audioTracks.length,
        tracks: audioTracks.map(t => ({
          participantSid: t.participant.sid,
          participantIdentity: t.participant.identity,
          isLocal:
            t.participant.sid === localParticipant?.sid ||
            t.participant.isLocal,
        })),
      });
    }
  }, [localAudioTrack, audioTracks, localParticipant]);

  const handleToggle = () => {
    const newState = isMuted; // Will be enabled if currently muted
    console.log('🎤 [MicButton] ✅ Toggling LOCAL microphone:', {
      currentState: isMuted ? 'MUTED' : 'UNMUTED',
      newState: newState ? 'ENABLING' : 'DISABLING',
      localParticipantSid: localParticipant?.sid,
      localParticipantIdentity: localParticipant?.identity,
    });

    localParticipant?.setMicrophoneEnabled(newState);

    // Log after a short delay to see if the change took effect
    setTimeout(() => {
      console.log('🎤 [MicButton] ✅ LOCAL microphone state after toggle:', {
        isMicrophoneEnabled: localParticipant?.isMicrophoneEnabled,
        trackMuted: localAudioTrack?.publication?.isMuted,
        participantSid: localParticipant?.sid,
      });
    }, 500);
  };

  return (
    <Pressable
      style={[
        tw.itemsCenter,
        tw.justifyCenter,
        styles.button,
        { backgroundColor: isMuted ? colors.danger : colors.primary },
      ]}
      accessibilityRole="button"
      accessibilityLabel={isMuted ? 'Unmute microphone' : 'Mute microphone'}
      onPress={handleToggle}
    >
      <Text style={styles.label}>{isMuted ? 'Unmute Mic' : 'Mute Mic'}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  label: {
    color: colors.onPrimary,
    fontWeight: '600',
    fontSize: 16,
  },
});
