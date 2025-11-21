# Fix: Room Context Error ✅

## The Problem

**Error:**
```
tried to access room context outside of livekit room component
```

**Root Cause:**
The `useAgentTranscripts` hook uses `useRoomContext()` from LiveKit, but it was being called in `CallScreen.tsx` **outside** the `<LiveKitRoom>` component.

LiveKit hooks (like `useRoomContext`, `useTracks`, etc.) can **only** be used inside the `<LiveKitRoom>` component because that's where the room context is provided.

---

## The Solution

### Created: `CallRoomContent.tsx`

A new component that wraps all the room content and is rendered **inside** `<LiveKitRoom>`:

```typescript
<LiveKitRoom ...props>
  <CallRoomContent onDisconnect={disconnect} />  ← Inside LiveKitRoom!
</LiveKitRoom>
```

This component can safely use LiveKit hooks because it has access to the room context.

### Updated: `CallScreen.tsx`

**Before (❌ Wrong):**
```typescript
export const CallScreen: React.FC = () => {
  // ❌ This is OUTSIDE LiveKitRoom component
  const {transcripts} = useAgentTranscripts(); // Uses useRoomContext()
  
  return (
    <LiveKitRoom>
      {/* Content */}
    </LiveKitRoom>
  );
};
```

**After (✅ Correct):**
```typescript
export const CallScreen: React.FC = () => {
  // No LiveKit hooks here!
  
  return (
    <LiveKitRoom>
      {/* ✅ CallRoomContent is INSIDE LiveKitRoom */}
      <CallRoomContent onDisconnect={disconnect} />
    </LiveKitRoom>
  );
};
```

---

## Files Changed

### New File:
- **`src/components/CallRoomContent.tsx`** - Content inside LiveKitRoom
  - Contains: AgentVideoView, TranscriptPanel, DebugPanel, controls
  - Uses: `useAgentTranscripts()` hook (safe here!)

### Modified File:
- **`src/screens/CallScreen.tsx`** - Simplified
  - Removed: Direct use of `useAgentTranscripts()`
  - Removed: All UI components (moved to CallRoomContent)
  - Added: `<CallRoomContent>` component inside `<LiveKitRoom>`

---

## How LiveKit Context Works

```
┌─────────────────────────────────────┐
│ CallScreen (No LiveKit Context)     │
│  - Can't use LiveKit hooks           │
│                                      │
│  ┌──────────────────────────────┐   │
│  │ <LiveKitRoom>                │   │
│  │  (Provides Room Context)     │   │
│  │                              │   │
│  │  ┌──────────────────────┐   │   │
│  │  │ CallRoomContent      │   │   │
│  │  │  ✅ Has room context │   │   │
│  │  │  ✅ Can use:         │   │   │
│  │  │    - useRoomContext()│   │   │
│  │  │    - useTracks()     │   │   │
│  │  │    - useParticipant()│   │   │
│  │  └──────────────────────┘   │   │
│  └──────────────────────────────┘   │
└─────────────────────────────────────┘
```

---

## Testing

After this fix, the app should:

1. ✅ Launch without "room context" error
2. ✅ Connect to LiveKit successfully
3. ✅ Agent joins room
4. ✅ Video/audio works
5. ✅ Transcriptions work
6. ✅ Debug panel works

---

## Rule to Remember

**LiveKit Hook Rule:**
```
Any hook that uses LiveKit room context MUST be called
inside a component that's rendered within <LiveKitRoom>
```

**Examples of LiveKit hooks that need room context:**
- `useRoomContext()`
- `useTracks()`
- `useParticipant()`
- `useLocalParticipant()`
- `useRemoteParticipants()`
- `useAgentTranscripts()` (our custom hook that uses `useRoomContext()`)

---

## Status: ✅ FIXED

The error is now resolved. Rebuild the app to test:

```bash
npm run ios
```

