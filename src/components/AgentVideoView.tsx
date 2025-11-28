import React, {useEffect, useState} from 'react';
import {StyleSheet, View, Text, ActivityIndicator} from 'react-native';
import {VideoTrack, useTracks, useRoomContext, useParticipants} from '@livekit/react-native';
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
  const participants = useParticipants();
  
  // Subscribe to ALL video tracks from ANY source (not just Camera)
  const videoTracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare, Track.Source.Unknown], {
    onlySubscribed: false, // Changed to false to get all tracks, not just subscribed
  });
  
  // Also get audio tracks to unmute them
  const audioTracks = useTracks([Track.Source.Microphone], {
    onlySubscribed: false,
  });
  
  console.log('[AgentVideo] 🔍 All video tracks:', videoTracks.map(t => ({
    participant: t.participant.identity,
    source: t.publication.source,
    kind: t.publication.kind,
    isSubscribed: t.publication.isSubscribed,
    trackSid: t.publication.trackSid,
  })));
  
  // Find the remote participant (AI agent) - check video OR audio tracks
  // The agent will be any non-local participant
  const agentVideoTrack = videoTracks.find(
    track => track.participant.sid !== room?.localParticipant?.sid
  );
  
  // Also find agent by audio track if no video
  const agentAudioTrack = audioTracks.find(
    track => track.participant.sid !== room?.localParticipant?.sid
  );
  
  console.log('[AgentVideo] 🎯 Selected agent track:', agentVideoTrack ? {
    participant: agentVideoTrack.participant.identity,
    source: agentVideoTrack.publication.source,
    isSubscribed: agentVideoTrack.publication.isSubscribed,
  } : 'NONE');
  
  // Use video track's participant if available, otherwise audio track's participant
  const agentParticipant = agentVideoTrack?.participant || agentAudioTrack?.participant;
  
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
  
  // Auto-unmute agent's audio track and log detailed state
  useEffect(() => {
    const agentAudioTrack = audioTracks.find(
      track => track.participant.sid !== room?.localParticipant?.sid
    );
    
    if (agentAudioTrack?.publication) {
      const pub = agentAudioTrack.publication;
      const track = pub.track;
      
      console.log('[AgentVideo] 🔊 Agent audio track found:', {
        participant: agentAudioTrack.participant.identity,
        isMuted: pub.isMuted,
        isSubscribed: pub.isSubscribed,
        trackExists: !!track,
        trackKind: track?.kind,
        trackEnabled: track ? (track as any).enabled : 'N/A',
        trackReadyState: track ? (track as any).mediaStreamTrack?.readyState : 'N/A',
      });
      
      // Check the underlying MediaStreamTrack
      if (track) {
        const mediaTrack = (track as any).mediaStreamTrack;
        if (mediaTrack) {
          console.log('[AgentVideo] 📊 MediaStreamTrack audio details:', {
            id: mediaTrack.id,
            kind: mediaTrack.kind,
            enabled: mediaTrack.enabled,
            readyState: mediaTrack.readyState,
            muted: mediaTrack.muted,
          });
          
          // Ensure it's enabled
          if (!mediaTrack.enabled) {
            mediaTrack.enabled = true;
            console.log('[AgentVideo] ✅ Enabled MediaStreamTrack for audio');
          }
        } else {
          console.log('[AgentVideo] ⚠️ No MediaStreamTrack found for audio');
        }
      }
      
      // Force enable the track even if publication says muted
      // Remote tracks can't be unmuted by client, but we can enable the MediaStreamTrack
      if (track) {
        const mediaTrack = (track as any).mediaStreamTrack;
        if (mediaTrack && !mediaTrack.enabled) {
          mediaTrack.enabled = true;
          console.log('[AgentVideo] ✅ Enabled MediaStreamTrack for agent audio');
        }
        
        // Also try to enable at track level
        if (typeof (track as any).enable === 'function') {
          (track as any).enable();
          console.log('[AgentVideo] ✅ Called track.enable() for agent audio');
        }
      }
      
      // Note: pub.isMuted is read-only for remote tracks (controlled by server)
      // But enabling the MediaStreamTrack should allow audio to play
    } else {
      console.log('[AgentVideo] ⏳ No agent audio track yet, audio tracks count:', audioTracks.length);
    }
  }, [audioTracks, room]);
  
  // Log video track changes
  useEffect(() => {
    if (agentVideoTrack) {
      console.log('[AgentVideo] 📹 Video track available:', {
        isSubscribed: agentVideoTrack.publication?.isSubscribed,
        isMuted: agentVideoTrack.publication?.isMuted,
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
    agentVideoTrack.publication.track;
  
  // Show real video if available
  if (hasVideo) {
    // Debug: Log detailed track info
    console.log('[AgentVideo] 🎥 Rendering agent video track');
    
    // Cast to VideoTrack to access video-specific properties
    const videoTrack = agentVideoTrack.publication.track as any;
    
    console.log('[AgentVideo] 📊 Track details:', {
      trackSid: agentVideoTrack.publication.trackSid,
      kind: agentVideoTrack.publication.kind,
      source: agentVideoTrack.publication.source,
      isMuted: agentVideoTrack.publication.isMuted,
      isSubscribed: agentVideoTrack.publication.isSubscribed,
      isEnabled: videoTrack?.isEnabled, // THIS IS KEY!
      dimensions: videoTrack?.dimensions,
      dimensionsWidth: videoTrack?.dimensions?.width,
      dimensionsHeight: videoTrack?.dimensions?.height,
      trackExists: !!agentVideoTrack.publication.track,
      mediaStreamID: videoTrack?.mediaStreamID,
      mediaStreamTrackID: videoTrack?.mediaStreamTrack?.id,
    });
    
    console.log('[AgentVideo] 💡 Rendering VideoTrack component');
    
    return (
      <View style={styles.container}>
        <VideoTrack
          trackRef={agentVideoTrack}
          objectFit="cover"
          style={styles.video}
          mirror={false}
        />
      </View>
    );
  }
  
  // Show loading while waiting for agent to connect (check both video and audio)
  if (showLoading && !agentParticipant && videoTracks.length === 0 && audioTracks.length === 0) {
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

