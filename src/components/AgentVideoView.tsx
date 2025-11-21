import React, {useEffect, useState} from 'react';
import {StyleSheet, View, Text, ActivityIndicator} from 'react-native';
import {VideoTrack, useTracks, useRoomContext} from '@livekit/react-native';
import {Track, RoomEvent} from 'livekit-client';

import {colors} from '../theme/colors';
import {AnimatedAvatar} from './AnimatedAvatar';

interface AgentVideoViewProps {
  /** Fallback to animated avatar if video not available */
  showFallback?: boolean;
  /** Show loading indicator while waiting for video */
  showLoading?: boolean;
}

/**
 * Component to display the AI agent's video track (Avatalk avatar)
 * Falls back to custom animated avatar if video is not available
 */
export const AgentVideoView: React.FC<AgentVideoViewProps> = ({
  showFallback = true,
  showLoading = true,
}) => {
  const room = useRoomContext();
  const [agentIdentity, setAgentIdentity] = useState<string | null>(null);
  
  // Subscribe to camera video tracks
  const videoTracks = useTracks([Track.Source.Camera], {
    onlySubscribed: true,
  });
  
  // Find the remote participant (AI agent)
  // The agent will be any non-local participant
  const agentVideoTrack = videoTracks.find(
    track => track.participant.sid !== room?.localParticipant?.sid
  );
  
  const agentParticipant = agentVideoTrack?.participant;
  
  // Track agent identity for logging and fallback
  useEffect(() => {
    if (agentParticipant) {
      setAgentIdentity(agentParticipant.identity);
      console.log('[AgentVideo] 🤖 Agent participant found:', {
        identity: agentParticipant.identity,
        name: agentParticipant.name,
        sid: agentParticipant.sid,
      });
    }
  }, [agentParticipant]);
  
  // Log video track changes
  useEffect(() => {
    if (agentVideoTrack) {
      console.log('[AgentVideo] 📹 Video track available:', {
        isSubscribed: agentVideoTrack.publication?.isSubscribed,
        isMuted: agentVideoTrack.publication?.isMuted,
        isEnabled: agentVideoTrack.publication?.track?.isEnabled,
        trackSid: agentVideoTrack.publication?.trackSid,
      });
    } else {
      console.log('[AgentVideo] ❌ No agent video track available yet');
    }
  }, [agentVideoTrack]);
  
  // Log track subscriptions
  useEffect(() => {
    if (!room) return;
    
    const handleTrackSubscribed = (track: any, publication: any, participant: any) => {
      if (participant.sid !== room.localParticipant?.sid) {
        console.log('[AgentVideo] ✅ Track subscribed:', {
          kind: track.kind,
          source: publication.source,
          participant: participant.identity,
        });
      }
    };
    
    const handleTrackUnsubscribed = (track: any, publication: any, participant: any) => {
      if (participant.sid !== room.localParticipant?.sid) {
        console.log('[AgentVideo] ❌ Track unsubscribed:', {
          kind: track.kind,
          source: publication.source,
          participant: participant.identity,
        });
      }
    };
    
    room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);
    room.on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed);
    
    return () => {
      room.off(RoomEvent.TrackSubscribed, handleTrackSubscribed);
      room.off(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed);
    };
  }, [room]);
  
  // Check if video is actually available and not muted
  const hasVideo = agentVideoTrack?.publication && 
    !agentVideoTrack.publication.isMuted &&
    agentVideoTrack.publication.track?.isEnabled;
  
  // Show real video if available
  if (hasVideo) {
    console.log('[AgentVideo] 🎥 Rendering agent video track');
    return (
      <View style={styles.container}>
        <VideoTrack
          trackRef={agentVideoTrack}
          objectFit="cover"
          style={styles.video}
        />
      </View>
    );
  }
  
  // Show loading while waiting for agent to connect
  if (showLoading && !agentParticipant && videoTracks.length === 0) {
    console.log('[AgentVideo] ⏳ Waiting for agent to connect...');
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Connecting to AI agent...</Text>
        </View>
      </View>
    );
  }
  
  // Show fallback animated avatar if enabled
  if (showFallback && agentParticipant) {
    console.log('[AgentVideo] 🎭 Showing fallback animated avatar');
    return (
      <View style={styles.container}>
        <AnimatedAvatar
          name={agentParticipant.name || agentParticipant.identity || 'Ava'}
          participantSid={agentParticipant.sid}
        />
      </View>
    );
  }
  
  // Default waiting state
  console.log('[AgentVideo] ⏳ Waiting for video track...');
  return (
    <View style={styles.container}>
      <View style={styles.placeholderContainer}>
        <Text style={styles.placeholderText}>
          Waiting for video...
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: colors.onSurface,
    fontSize: 16,
    fontWeight: '500',
  },
  placeholderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  placeholderText: {
    color: colors.onSurfaceSecondary,
    fontSize: 14,
  },
});

