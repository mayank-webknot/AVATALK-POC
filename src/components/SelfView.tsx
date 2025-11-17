import React, {useMemo} from 'react';
import {StyleSheet, View} from 'react-native';
import {
  VideoTrack,
  useLocalParticipant,
  useTracks,
} from '@livekit/react-native';
import {Track} from 'livekit-client';
import {tw} from 'react-native-tailwindcss';

import {colors} from '../theme/colors';
import {AnimatedAvatar} from './AnimatedAvatar';

export const SelfView: React.FC = () => {
  const {localParticipant} = useLocalParticipant();
  
  // Get all camera tracks (local + remote)
  const tracks = useTracks([Track.Source.Camera], {
    onlySubscribed: false,
  });

  const localCameraTrack = useMemo(
    () => tracks.find(track => track.participant.sid === localParticipant?.sid),
    [tracks, localParticipant?.sid],
  );

  const remoteCameraTracks = useMemo(
    () => tracks.filter(track => track.participant.sid !== localParticipant?.sid),
    [tracks, localParticipant?.sid],
  );

  // Check if local camera is actually enabled and has video
  const hasLocalVideo = localCameraTrack && 
    localCameraTrack.publication && 
    !localCameraTrack.publication.isMuted &&
    localCameraTrack.publication.track?.isEnabled;

  return (
    <View style={[tw.flex1, styles.container]}>
      {/* Show remote participants first (if any) */}
      {remoteCameraTracks.length > 0 ? (
        remoteCameraTracks.map(track => {
          const hasRemoteVideo = track.publication && 
            !track.publication.isMuted &&
            track.publication.track?.isEnabled;
          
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
        /* No remote participants - show local participant avatar with animations */
        /* Note: We show avatar but don't play local audio to prevent echo */
        hasLocalVideo ? (
          <VideoTrack
            key={localCameraTrack.participant.sid}
            trackRef={localCameraTrack}
            mirror={true}
            objectFit="cover"
            style={styles.video}
          />
        ) : (
          localParticipant && (
            <AnimatedAvatar
              name={localParticipant.name || localParticipant.identity}
              participantSid={localParticipant.sid}
            />
          )
        )
      )}
      
      {/* Fallback if no participants at all */}
      {!localParticipant && tracks.length === 0 && (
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

