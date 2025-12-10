import { useCallback, useEffect, useState } from 'react';
import { useRoomContext } from '@livekit/react-native';
import { RoomEvent, TranscriptionSegment } from 'livekit-client';

interface TranscriptEntry {
  text: string;
  participant: string;
  timestamp: number;
  isFinal: boolean;
}

interface UseAgentTranscriptsOptions {
  enabled?: boolean;
  onTranscript?: (entry: TranscriptEntry) => void;
}

/**
 * Hook to listen for LiveKit agent transcriptions
 * This uses the built-in LiveKit transcription feature (not data packets)
 *
 * The backend enables this with: room_output_options=RoomOutputOptions(transcription_enabled=True)
 */
export const useAgentTranscripts = (options?: UseAgentTranscriptsOptions) => {
  const enabled = options?.enabled ?? true;
  const onTranscript = options?.onTranscript;

  const room = useRoomContext();
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [currentTranscript, setCurrentTranscript] = useState<string>('');

  useEffect(() => {
    if (!enabled || !room) {
      console.log('[AgentTranscripts] ❌ Not enabled or no room', {
        enabled,
        hasRoom: !!room,
      });
      return;
    }

    // Check if room is fully initialized
    if (!room.state || room.state === 'disconnected') {
      console.log('[AgentTranscripts] ⏳ Room not connected yet, waiting...');
      return;
    }

    console.log('[AgentTranscripts] ✅ Setting up transcription listener');

    /**
     * TranscriptionReceived event is fired when the agent sends transcription data
     * This is different from DataReceived - it's specifically for speech-to-text
     */
    const handleTranscriptionReceived = (
      segments: TranscriptionSegment[],
      participant: any,
      publication: any,
    ) => {
      if (!segments || segments.length === 0) {
        console.log('[AgentTranscripts] ⚠️ Empty segments received');
        return;
      }

      // Combine all segments into a single text
      const text = segments.map(s => s.text).join(' ');
      const isFinal = segments.some(s => s.final);

      const participantIdentity = participant?.identity || 'Agent';
      const participantName = participant?.name || participantIdentity;
      const participantSid = participant?.sid || 'unknown';

      // Check if this is from local participant (user) or remote (agent)
      const isLocal =
        participant?.isLocal || participantSid === room?.localParticipant?.sid;
      const participantType = isLocal ? '✅ LOCAL (YOU)' : '🔴 REMOTE (AGENT)';

      console.log(
        `[AgentTranscripts] 📝 Transcription received (${participantType}):`,
        {
          text,
          participant: participantName,
          participantIdentity,
          participantSid,
          isLocal,
          isFinal,
          segmentCount: segments.length,
          source: publication?.source,
          localParticipantSid: room?.localParticipant?.sid,
        },
      );

      const entry: TranscriptEntry = {
        text,
        participant: participantName,
        timestamp: Date.now(),
        isFinal,
      };

      // Update current transcript (for interim results)
      if (!isFinal) {
        setCurrentTranscript(text);
      } else {
        // Final transcript - add to history
        setCurrentTranscript('');
        setTranscripts(prev => [...prev, entry]);
      }

      // Call callback if provided
      if (onTranscript) {
        onTranscript(entry);
      }
    };

    room.on(RoomEvent.TranscriptionReceived, handleTranscriptionReceived);
    console.log('[AgentTranscripts] ✅ Transcription listener attached');

    return () => {
      console.log('[AgentTranscripts] 🧹 Cleaning up transcription listener');
      room.off(RoomEvent.TranscriptionReceived, handleTranscriptionReceived);
    };
  }, [enabled, room, onTranscript]);

  const clearTranscripts = useCallback(() => {
    setTranscripts([]);
    setCurrentTranscript('');
  }, []);

  return {
    /** All final transcripts */
    transcripts,
    /** Current interim transcript (not yet finalized) */
    currentTranscript,
    /** Clear all transcripts */
    clearTranscripts,
  };
};
