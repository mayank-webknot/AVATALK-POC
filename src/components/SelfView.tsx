import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  VideoTrack,
  useLocalParticipant,
  useTracks,
} from '@livekit/react-native';
import { Track } from 'livekit-client';
import { tw } from 'react-native-tailwindcss';

import { colors } from '../theme/colors';
import { AnimatedAvatar } from './AnimatedAvatar';

export const SelfView: React.FC = () => {
  const { localParticipant } = useLocalParticipant();

  // Get all camera tracks (local + remote)
  const tracks = useTracks([Track.Source.Camera], {
    onlySubscribed: false,
  });

  const remoteCameraTracks = useMemo(
    () =>
      tracks.filter(track => track.participant.sid !== localParticipant?.sid),
    [tracks, localParticipant?.sid],
  );

  return (
    <View style={[tw.flex1, styles.container]}>
      {/* Show remote participants first (if any) */}
      {remoteCameraTracks.length > 0 ? (
        remoteCameraTracks.map(track => {
          const hasRemoteVideo = true;

          return hasRemoteVideo ? (
            <VideoTrack
              key={track.participant.sid}
              trackRef={track}
              objectFit="cover"
              style={styles.video}
            />
          ) : (
            <AnimatedAvatar
              key={track.participant.sid}
              name={track.participant.name || track.participant.identity}
              participantSid={track.participant.sid}
            />
          );
        })
      ) : (
        <AnimatedAvatar name="Connecting..." />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'visible', // Changed to visible so avatar isn't clipped
  },
  video: {
    minHeight: 220,
    borderWidth: 1,
    borderColor: 'red',
    flex: 1,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  placeholderText: {
    color: colors.onSurfaceSecondary,
    fontSize: 14,
  },
});
