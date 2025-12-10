import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, Animated } from 'react-native';
import { useTracks, useRoomContext } from '@livekit/react-native';
import { Track, RoomEvent } from 'livekit-client';

import { colors } from '../theme/colors';

interface AnimatedAvatarProps {
  name?: string;
  participantSid?: string;
}

export const AnimatedAvatar: React.FC<AnimatedAvatarProps> = ({
  name,
  participantSid,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false); // Controls badge text
  const [isActivelySpeaking, setIsActivelySpeaking] = useState(false); // Controls animations
  const [audioLevel, setAudioLevel] = useState(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const breatheAnim = useRef(new Animated.Value(1)).current;
  const room = useRoomContext();

  // Get audio tracks to detect speaking
  const audioTracks = useTracks([Track.Source.Microphone], {
    onlySubscribed: false,
  });

  // Find the audio track for this participant
  const audioTrack = participantSid
    ? audioTracks.find(track => track.participant.sid === participantSid)
    : audioTracks[0];

  // Determine if this is the local participant (user) or remote (AI)
  const isLocalParticipant = room?.localParticipant?.sid === participantSid;

  // Monitor active speakers from LiveKit (better than just mute state)
  useEffect(() => {
    if (!room || !participantSid) {
      console.log('[Avatar] No room or participantSid:', {
        hasRoom: !!room,
        participantSid,
      });
      return;
    }

    // Check if room is connected
    if (!room.state || room.state === 'disconnected') {
      console.log(
        '[Avatar] Room not connected yet, skipping active speaker setup',
      );
      return;
    }

    console.log('[Avatar] Setting up active speaker listener for:', name);

    const handleActiveSpeakersChanged = (speakers: any[]) => {
      if (!speakers || !Array.isArray(speakers)) {
        console.warn('[Avatar] Invalid speakers array:', speakers);
        setIsSpeaking(false);
        setAudioLevel(0);
        return;
      }

      // Check if ANY remote participant is speaking (AI talking)
      const isAnyRemoteSpeaking = speakers.some(
        speaker => speaker?.sid !== room?.localParticipant?.sid,
      );

      // Check if THIS participant is speaking
      const isThisParticipantSpeaking = speakers.some(
        speaker => speaker?.sid === participantSid,
      );

      console.log(`[Avatar] ${name} (isLocal: ${isLocalParticipant}):`, {
        isThisParticipantSpeaking,
        isAnyRemoteSpeaking,
        totalSpeakers: speakers.length,
      });

      // REVERSED LOGIC:
      // If this is local participant (user):
      //   - Show "Speaking" when AI (remote) is talking
      //   - Show "Listening" when user (local) is talking
      if (isLocalParticipant) {
        // For local participant avatar: show opposite of what's happening
        // When remote speaks → "Speaking" (AI is speaking to user)
        // When local speaks → "Listening" (AI is listening to user)
        if (isAnyRemoteSpeaking) {
          const remoteSpeaker = speakers.find(
            s => s?.sid !== room?.localParticipant?.sid,
          );
          const level = remoteSpeaker?.audioLevel || 0.5;
          setAudioLevel(level);
          setIsSpeaking(true); // Badge: "Speaking"
          setIsActivelySpeaking(true); // Animations: ON
          console.log(`[Avatar] ${name} showing SPEAKING (AI is talking)`);
        } else if (isThisParticipantSpeaking) {
          const speaker = speakers.find(s => s?.sid === participantSid);
          const level = speaker?.audioLevel || 0.5;
          setAudioLevel(level);
          setIsSpeaking(false); // Badge: "Listening"
          setIsActivelySpeaking(true); // Animations: ON (user speaking!)
          console.log(
            `[Avatar] ${name} showing LISTENING (user is talking) - animations ON`,
          );
        } else {
          setAudioLevel(0);
          setIsSpeaking(false); // Badge: "Listening"
          setIsActivelySpeaking(false); // Animations: OFF (idle)
          console.log(`[Avatar] ${name} showing LISTENING (idle)`);
        }
      } else {
        // For remote participants: normal logic
        if (isThisParticipantSpeaking) {
          const speaker = speakers.find(s => s?.sid === participantSid);
          const level = speaker?.audioLevel || 0.5;
          setAudioLevel(level);
          setIsSpeaking(true);
          setIsActivelySpeaking(true);
        } else {
          setAudioLevel(0);
          setIsSpeaking(false);
          setIsActivelySpeaking(false);
        }
      }
    };

    try {
      room.on(RoomEvent.ActiveSpeakersChanged, handleActiveSpeakersChanged);
      console.log('[Avatar] Active speaker listener attached successfully');
    } catch (error) {
      console.error(
        '[Avatar] Failed to attach active speaker listener:',
        error,
      );
    }

    return () => {
      try {
        room.off(RoomEvent.ActiveSpeakersChanged, handleActiveSpeakersChanged);
      } catch (error) {
        console.error(
          '[Avatar] Failed to remove active speaker listener:',
          error,
        );
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, participantSid, name]);

  // This useEffect is now just for logging - we use ActiveSpeakersChanged for detection
  useEffect(() => {
    if (audioTrack?.publication) {
      console.log('[Avatar] Audio track available:', {
        hasTrack: !!audioTrack,
        hasPublication: !!audioTrack?.publication,
        isMuted: audioTrack.publication.isMuted,
        participantSid,
        participantName: name,
      });
    }
  }, [audioTrack, name, participantSid]);

  // Breathing animation when listening (idle)
  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null;

    if (!isActivelySpeaking) {
      animation = Animated.loop(
        Animated.sequence([
          Animated.timing(breatheAnim, {
            toValue: 1.03,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(breatheAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
      );
      animation.start();
    } else {
      breatheAnim.setValue(1);
    }

    return () => {
      if (animation) {
        animation.stop();
      }
    };
  }, [isActivelySpeaking, breatheAnim]);

  // Animate when speaking - MUCH FASTER lip sync
  useEffect(() => {
    let scaleAnimation: Animated.CompositeAnimation | null = null;
    let pulseAnimation: Animated.CompositeAnimation | null = null;

    if (isActivelySpeaking) {
      // FAST lip sync animation - 100-150ms cycles
      const speed = audioLevel > 0.5 ? 100 : 150; // Very fast!
      const maxScale = 1.08 + audioLevel * 0.12; // 1.08 to 1.20

      scaleAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: maxScale,
            duration: speed,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: speed,
            useNativeDriver: true,
          }),
        ]),
      );
      scaleAnimation.start();

      // Fast pulse rings
      const pulseSpeed = 300;

      pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: pulseSpeed,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: pulseSpeed,
            useNativeDriver: true,
          }),
        ]),
      );
      pulseAnimation.start();
    } else {
      scaleAnim.setValue(1);
      pulseAnim.setValue(0);
    }

    return () => {
      if (scaleAnimation) {
        scaleAnimation.stop();
      }
      if (pulseAnimation) {
        pulseAnimation.stop();
      }
    };
  }, [isActivelySpeaking, audioLevel, scaleAnim, pulseAnim]);

  const pulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0],
  });

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.5],
  });

  return (
    <View style={styles.container}>
      {/* Outer pulse rings when speaking */}
      {isSpeaking && (
        <>
          <Animated.View
            style={[
              styles.pulseRing,
              {
                opacity: pulseOpacity,
                transform: [{ scale: pulseScale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.pulseRing,
              styles.pulseRingOuter,
              {
                opacity: pulseOpacity,
                transform: [{ scale: pulseScale }],
              },
            ]}
          />
        </>
      )}

      {/* Avatar container */}
      <Animated.View
        style={[
          styles.avatarContainer,
          { transform: [{ scale: isSpeaking ? scaleAnim : breatheAnim }] },
        ]}
      >
        {/* Avatar background */}
        <View style={[styles.avatarBg, isSpeaking && styles.avatarBgSpeaking]}>
          {/* Face */}
          <View style={styles.face}>
            {/* Eyes */}
            <View style={styles.eyes}>
              <View style={styles.eye}>
                <View style={styles.eyeball} />
              </View>
              <View style={styles.eye}>
                <View style={styles.eyeball} />
              </View>
            </View>

            {/* Mouth */}
            <View style={[styles.mouth, isSpeaking && styles.mouthSpeaking]}>
              {isSpeaking && <View style={styles.mouthInner} />}
            </View>
          </View>

          {/* Hair decoration */}
          <View style={styles.hair}>
            <View style={styles.hairStrand} />
            <View style={[styles.hairStrand, styles.hairStrandMiddle]} />
            <View style={[styles.hairStrand, styles.hairStrandRight]} />
          </View>
        </View>
      </Animated.View>

      {/* Name */}
      {name && <Text style={styles.name}>{name}</Text>}

      {/* Status badge */}
      <View
        style={[styles.statusBadge, isSpeaking && styles.statusBadgeSpeaking]}
      >
        <View
          style={[styles.statusDot, isSpeaking && styles.statusDotSpeaking]}
        />
        <Text style={styles.statusText}>
          {isSpeaking ? 'Speaking' : 'Listening'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 40, // Add padding to prevent cropping
  },
  pulseRing: {
    position: 'absolute',
    marginBottom: 100,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#FF6B9D',
  },
  pulseRingOuter: {
    width: 180,
    height: 180,
    marginBottom: 100,
    borderRadius: 90,
    backgroundColor: '#FFB4D0',
  },
  avatarContainer: {
    marginBottom: 30,
  },
  avatarBg: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#FFE5F0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FF6B9D',
    shadowColor: '#FF6B9D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  avatarBgSpeaking: {
    borderColor: '#FF1493',
    backgroundColor: '#FFF0F7',
    shadowColor: '#FF1493',
    shadowOpacity: 0.5,
    shadowRadius: 12,
  },
  face: {
    alignItems: 'center',
  },
  eyes: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 12,
  },
  eye: {
    width: 16,
    height: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeball: {
    width: 6,
    height: 6,
    backgroundColor: '#333333',
    borderRadius: 3,
  },
  mouth: {
    width: 28,
    height: 14,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: '#FF6B9D',
    backgroundColor: 'transparent',
  },
  mouthSpeaking: {
    width: 36,
    height: 24,
    borderRadius: 18,
    borderTopWidth: 2,
    backgroundColor: '#FF6B9D',
  },
  mouthInner: {
    width: 20,
    height: 12,
    backgroundColor: '#FF1493',
    borderRadius: 10,
    alignSelf: 'center',
    marginTop: 6,
  },
  hair: {
    position: 'absolute',
    top: -8,
    flexDirection: 'row',
    gap: 8,
  },
  hairStrand: {
    width: 12,
    height: 24,
    backgroundColor: '#8B4789',
    borderRadius: 6,
    transform: [{ rotate: '-15deg' }],
  },
  hairStrandMiddle: {
    height: 28,
    backgroundColor: '#9D5B9A',
    transform: [{ rotate: '0deg' }],
  },
  hairStrandRight: {
    transform: [{ rotate: '15deg' }],
    backgroundColor: '#8B4789',
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.onSurface,
    marginTop: 8,
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(34, 211, 238, 0.2)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.5)',
  },
  statusBadgeSpeaking: {
    backgroundColor: 'rgba(255, 107, 157, 0.3)',
    borderColor: '#FF6B9D',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  statusDotSpeaking: {
    backgroundColor: '#FF1493',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.onSurface,
  },
});
