import React, { useMemo } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import {
  VideoTrack,
  useLocalParticipant,
  useParticipants,
} from '@livekit/react-native';

import { colors } from '../theme/colors';

export const SelfView: React.FC = () => {
  const { localParticipant } = useLocalParticipant();
  const participants = useParticipants();

  // Get remote participants and their video tracks from websocket (backend)
  const remoteVideoTracks = useMemo(() => {
    const tracks: Array<{
      participant: any;
      publication: any;
      source: any;
    }> = [];

    participants.forEach(participant => {
      // Skip local participant - we only want remote (backend) video frames
      if (participant.sid === localParticipant?.sid) {
        return;
      }

      // Get video track publications from remote participant
      // These tracks contain video frames received via websocket
      participant.videoTrackPublications.forEach((publication: any) => {
        // Only include tracks that have an active video track
        if (publication.track && publication.track.kind === 'video') {
          tracks.push({
            participant,
            publication,
            source: publication.source,
          });
        }
      });
    });

    console.log(
      '[SelfView] Remote video tracks from websocket:',
      tracks.length,
    );
    return tracks;
  }, [participants, localParticipant?.sid]);

  return (
    <View style={styles.container}>
      {remoteVideoTracks.map((trackRef, index) => {
        if (trackRef.publication?.track) {
          return (
            <View
              key={trackRef.participant.sid || index}
              style={styles.videoContainer}
            >
              <VideoTrack
                trackRef={trackRef}
                objectFit="cover"
                style={styles.video}
              />
              {/* Small indicator that video is being rendered */}
              <View style={styles.indicator}>
                <Text style={styles.indicatorText}>● Live</Text>
              </View>
            </View>
          );
        }
        return null;
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    width: '100%',
    height: '100%',
    flex: 1,
  },
  videoContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
    flex: 1,
  },
  indicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  indicatorText: {
    color: '#4CAF50',
    fontSize: 11,
    fontWeight: '600',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});
