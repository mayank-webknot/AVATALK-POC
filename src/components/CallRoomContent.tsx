import React, {useState, useEffect} from 'react';
import {StyleSheet, View, Text, Pressable} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useLocalParticipant, useRoomContext} from '@livekit/react-native';

import {AgentVideoView} from './AgentVideoView';
import {TranscriptPanel} from './TranscriptPanel';
import {DebugPanel} from './DebugPanel';
import {MicButton} from './MicButton';
import {useAgentTranscripts} from '../hooks/useAgentTranscripts';
import {colors} from '../theme/colors';

interface CallRoomContentProps {
  onDisconnect: () => void;
}

/**
 * Content inside LiveKitRoom - has access to room context
 * This component MUST be inside <LiveKitRoom> to use LiveKit hooks
 */
export const CallRoomContent: React.FC<CallRoomContentProps> = ({
  onDisconnect,
}) => {
  const navigation = useNavigation();
  const [showTranscripts, setShowTranscripts] = useState(true);
  const [showDebug, setShowDebug] = useState(false);
  const room = useRoomContext();
  const {localParticipant, isMicrophoneEnabled} = useLocalParticipant();

  // Auto-unmute local microphone when connected and log detailed status
  useEffect(() => {
    if (room && localParticipant) {
      console.log('[CallRoomContent] 🎤 Local microphone status:', {
        isMicrophoneEnabled,
        roomState: room.state,
        participantSid: localParticipant.sid,
        hasAudioTracks: localParticipant.audioTrackPublications.length,
      });
      
      if (!isMicrophoneEnabled) {
        console.log('[CallRoomContent] 🔊 Unmuting local microphone...');
        localParticipant.setMicrophoneEnabled(true);
        
        // Verify it was enabled
        setTimeout(() => {
          console.log('[CallRoomContent] ✅ Microphone enabled check:', {
            isMicrophoneEnabled: localParticipant.isMicrophoneEnabled,
            audioTracks: localParticipant.audioTrackPublications.length,
          });
        }, 500);
      }
    }
  }, [room, localParticipant, isMicrophoneEnabled]);

  // This hook uses useRoomContext(), so it MUST be inside LiveKitRoom
  const {transcripts, currentTranscript} = useAgentTranscripts({
    enabled: true,
    onTranscript: (entry) => {
      console.log('[CallScreen] 📝 New transcript:', entry);
    },
  });

  return (
    <View style={styles.room}>
      {/* Main agent video view */}
      <View style={styles.preview}>
        <AgentVideoView showFallback={true} showLoading={true} />
      </View>

      {/* Transcript panel */}
      {showTranscripts && (
        <View style={styles.transcriptContainer}>
          <TranscriptPanel
            transcripts={transcripts}
            currentTranscript={currentTranscript}
          />
        </View>
      )}

      {/* Controls */}
      <View style={styles.controls}>
        <MicButton />
        <View style={styles.buttonRow}>
          <Pressable
            style={styles.transcriptToggle}
            onPress={() => setShowTranscripts(!showTranscripts)}>
            <Text style={styles.transcriptToggleText}>
              {showTranscripts ? '📝 Hide' : '📝 Show'}
            </Text>
          </Pressable>
          <Pressable
            style={styles.debugToggle}
            onPress={() => setShowDebug(!showDebug)}>
            <Text style={styles.debugToggleText}>🐛</Text>
          </Pressable>
        </View>
        <Pressable
          style={styles.endButton}
          onPress={() => {
            onDisconnect();
            navigation.goBack();
          }}>
          <Text style={styles.endButtonText}>End Chat</Text>
        </Pressable>
      </View>

      {/* Debug Panel */}
      {showDebug && (
        <DebugPanel visible={showDebug} onClose={() => setShowDebug(false)} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  room: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  preview: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  transcriptContainer: {
    maxHeight: 120,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  controls: {
    alignItems: 'center',
    gap: 12,
    paddingBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  transcriptToggle: {
    backgroundColor: colors.surface,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  transcriptToggleText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  debugToggle: {
    backgroundColor: colors.surface,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  debugToggleText: {
    fontSize: 16,
  },
  endButton: {
    backgroundColor: colors.danger,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endButtonText: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
});

