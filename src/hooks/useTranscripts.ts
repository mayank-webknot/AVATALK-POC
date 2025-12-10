import { useCallback, useEffect } from 'react';
import { useRoomContext } from '@livekit/react-native';
import {
  DataPacket_Kind,
  LocalParticipant,
  RemoteParticipant,
  RoomEvent,
} from 'livekit-client';

import { useSessionStore } from '../state/useSessionStore';

const TRANSCRIPT_TOPIC = 'transcript';

interface UseTranscriptsOptions {
  enabled?: boolean;
}

interface TranscriptPayload {
  message: string;
  author?: string;
  timestamp?: number;
}

const decodePayload = (payload: Uint8Array) => {
  try {
    const json = String.fromCharCode(...payload);
    return JSON.parse(json) as TranscriptPayload;
  } catch {
    return null;
  }
};

export const useTranscripts = (options?: UseTranscriptsOptions) => {
  const enabled = options?.enabled ?? false;

  const room = useRoomContext();
  const transcripts = useSessionStore(state => state.transcripts);
  const addTranscript = useSessionStore(state => state.addTranscript);
  const clearTranscripts = useSessionStore(state => state.clearTranscripts);

  useEffect(() => {
    if (!enabled || !room) {
      console.log('[Transcripts] ❌ Not enabled or no room', {
        enabled,
        hasRoom: !!room,
      });
      return;
    }

    // Check if room is fully initialized
    if (!room.state || room.state === 'disconnected') {
      console.log('[Transcripts] ⏳ Room not connected yet, waiting...');
      return;
    }

    console.log(
      '[Transcripts] ✅ Setting up data listener for room:',
      room.name,
    );
    console.log('[Transcripts] 📡 Listening for topic:', TRANSCRIPT_TOPIC);
    console.log('[Transcripts] 👥 Participants:', room.numParticipants || 0);

    // Log all data received, not just transcripts
    const handleDataReceived = (
      payload: Uint8Array,
      participant?: RemoteParticipant | LocalParticipant,
      kind?: DataPacket_Kind,
      topic?: string,
    ) => {
      const isLocal =
        participant?.isLocal ||
        participant?.sid === room?.localParticipant?.sid;
      const participantType = isLocal ? '✅ LOCAL' : '🔴 REMOTE';

      console.log(`[Transcripts] 📨 Data received (${participantType}):`, {
        topic: topic || 'undefined',
        expectedTopic: TRANSCRIPT_TOPIC,
        topicMatch: topic === TRANSCRIPT_TOPIC,
        kind,
        participantIdentity: participant?.identity,
        participantName: participant?.name,
        participantSid: participant?.sid,
        isLocal,
        payloadSize: payload.length,
        payloadPreview: payload.slice(0, 50),
      });

      // Try to decode any data for debugging
      const decoded = decodePayload(payload);
      console.log(
        `[Transcripts] 🔍 Decoded data (${participantType}):`,
        decoded,
      );

      if (topic !== TRANSCRIPT_TOPIC) {
        console.log(
          `[Transcripts] ⚠️ Ignoring data - topic mismatch (${participantType}). Got:`,
          topic,
          'Expected:',
          TRANSCRIPT_TOPIC,
        );
        return;
      }

      if (decoded) {
        console.log(
          `[Transcripts] ✅ Valid transcript received (${participantType}):`,
          {
            ...decoded,
            participantIdentity: participant?.identity,
            participantSid: participant?.sid,
            isLocal,
          },
        );

        // Add participant info to transcript for clarity
        const author =
          decoded.author ||
          participant?.identity ||
          (isLocal ? 'You' : 'Agent');
        const prefix = `${author}: `;
        addTranscript(`${prefix}${decoded.message}`);
      } else {
        console.log(
          `[Transcripts] ❌ Failed to decode payload (${participantType})`,
        );
        const identity = participant?.identity ?? 'Unknown';
        addTranscript(`${identity}: [unparsable message]`);
      }
    };

    room.on(RoomEvent.DataReceived, handleDataReceived);
    console.log('[Transcripts] ✅ Listener attached successfully');

    // Also log when participants join/leave
    const handleParticipantConnected = (participant: any) => {
      console.log('[Transcripts] 👋 Participant joined:', {
        identity: participant.identity,
        name: participant.name,
        sid: participant.sid,
      });
    };

    room.on(RoomEvent.ParticipantConnected, handleParticipantConnected);

    return () => {
      console.log('[Transcripts] 🧹 Cleaning up listener');
      room.off(RoomEvent.DataReceived, handleDataReceived);
      room.off(RoomEvent.ParticipantConnected, handleParticipantConnected);
    };
  }, [addTranscript, enabled, room]);

  const appendTranscript = useCallback(
    (message: string) => {
      addTranscript(message);
    },
    [addTranscript],
  );

  const sendTranscript = useCallback(
    async (message: string) => {
      if (!room?.localParticipant) {
        return;
      }
      const payload: TranscriptPayload = {
        message,
        timestamp: Date.now(),
        author: room.localParticipant.identity,
      };
      const json = JSON.stringify(payload);
      // Convert string to Uint8Array for React Native compatibility
      const data = new Uint8Array(
        json.split('').map(char => char.charCodeAt(0)),
      );
      await room.localParticipant.publishData(data, {
        reliable: true,
        topic: TRANSCRIPT_TOPIC,
      });
    },
    [room],
  );

  return {
    transcripts,
    appendTranscript,
    sendTranscript,
    clearTranscripts,
  };
};
