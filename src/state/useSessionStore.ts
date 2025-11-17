import {create} from 'zustand';

interface SessionState {
  transcripts: string[];
  addTranscript: (message: string) => void;
  clearTranscripts: () => void;
}

export const useSessionStore = create<SessionState>(set => ({
  transcripts: [],
  addTranscript: message =>
    set(state => ({transcripts: [...state.transcripts, message]})),
  clearTranscripts: () => set({transcripts: []}),
}));

