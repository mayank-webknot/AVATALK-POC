# Frontend Changes Summary

## 🎯 Overview

Your React Native frontend has been updated to work seamlessly with the backend `agent_worker.py` file. The key change is that your frontend now displays the **real Avatalk video avatar** instead of the custom illustrated avatar.

---

## ✨ New Features

### 1. **Real Video Track Integration** 🎥
- **New Component**: `AgentVideoView.tsx`
  - Displays the actual Avatalk avatar video sent from backend
  - Falls back to animated avatar if video unavailable
  - Shows loading state while connecting
  - Full logging for debugging

### 2. **Agent Transcription Support** 📝
- **New Hook**: `useAgentTranscripts.ts`
  - Listens to LiveKit's built-in transcription events
  - Displays real-time captions of what the agent says
  - Supports both interim and final transcripts
  - Separate from old data packet transcripts

### 3. **Enhanced Transcript Panel** 💬
- **Updated**: `TranscriptPanel.tsx`
  - Shows participant name with each message
  - Displays interim transcripts in italic
  - Better formatting and styling
  - Auto-scrolls to latest message

### 4. **Debug Panel** 🐛
- **New Component**: `DebugPanel.tsx`
  - Real-time room state monitoring
  - Track subscription status
  - Event log viewer
  - Participant information
  - Accessible via 🐛 button in call screen

### 5. **Updated Call Screen** 📱
- **Modified**: `CallScreen.tsx`
  - Now uses `AgentVideoView` instead of `SelfView` for main display
  - Added transcript toggle button
  - Added debug panel toggle button
  - Better layout for captions
  - Integrated agent transcription hook

---

## 📁 Files Created

```
src/
├── components/
│   ├── AgentVideoView.tsx        [NEW] - Displays agent video track
│   └── DebugPanel.tsx             [NEW] - Debug tools
└── hooks/
    └── useAgentTranscripts.ts     [NEW] - Agent transcription listener
```

---

## 📝 Files Modified

```
src/
├── components/
│   └── TranscriptPanel.tsx        [UPDATED] - New props interface
└── screens/
    └── CallScreen.tsx             [UPDATED] - New video/transcript integration
```

---

## 🔄 How It Works Now

### Before (Custom Avatar)
```
User speaks → LiveKit → Agent responds → Custom illustrated avatar animates based on audio levels
```

### After (Real Video)
```
User speaks → LiveKit → Agent responds → 
├─> ElevenLabs TTS generates audio → Audio track published
├─> Avatalk generates lip-synced video → Video track published
└─> Transcription text → TranscriptionReceived event

Frontend receives all three:
├─> VideoView renders Avatalk avatar video
├─> Audio plays automatically (LiveKit)
└─> TranscriptPanel shows captions
```

---

## 🎮 User Interface Changes

### Main Screen Layout

```
┌─────────────────────────────────┐
│     Room: ava-talk-xyz...       │
├─────────────────────────────────┤
│                                 │
│   [Agent Video View]            │ ← Real Avatalk video
│   (Avatalk animated avatar)     │
│                                 │
├─────────────────────────────────┤
│ [Transcript Panel - Toggle]     │ ← Agent captions
│  Ava: Welcome to MAP!           │
│  Ava: How can I help?          │
└─────────────────────────────────┘
│                                 │
│        [  🎤  ]  (Mic button)   │
│    [📝 Hide] [🐛] (Toggles)    │
│     [End Chat] (End button)     │
└─────────────────────────────────┘
```

### Debug Panel (press 🐛)

```
┌─────────────────────────────────┐
│  🐛 Debug Panel            [✕]  │
├─────────────────────────────────┤
│ Room State                      │
│  State: connected               │
│  Name: ava-talk-xyz             │
│  Participants: 2                │
│                                 │
│ Local Participant               │
│  Identity: user-abc123          │
│                                 │
│ Video Tracks (1)                │
│  Track 1:                       │
│   Participant: agent            │
│   Subscribed: ✅                │
│   Muted: 🔊                     │
│                                 │
│ Audio Tracks (2)                │
│  ... (tracks info)              │
│                                 │
│ Recent Events                   │
│  [10:23:45] TrackSubscribed     │
│  [10:23:46] TranscriptionRcvd   │
└─────────────────────────────────┘
```

---

## 🚀 Testing the Changes

### Step 1: Check Environment Variables

Make sure your `.env` file has:
```bash
# Add to .env if not present
LIVEKIT_TOKEN_URL=http://localhost:7860/token
```

### Step 2: Rebuild the App

```bash
# For iOS
npm run ios

# For Android
npm run android
```

### Step 3: Start a Call

1. Open the app
2. Go to Lobby Screen
3. Press "Start Call"
4. Wait for agent to connect

### Step 4: What to Expect

✅ **Success Indicators:**
- You see a video of the Avatalk avatar (not the illustrated one)
- Audio plays when agent speaks
- Captions appear in the transcript panel
- Agent's mouth movements match the audio

❌ **If Video Doesn't Appear:**
- Press the 🐛 button to open Debug Panel
- Check if Video Tracks shows any tracks
- Check if track is subscribed and not muted
- See backend troubleshooting below

### Step 5: Use Debug Panel

Press 🐛 button to see:
- Connection status
- Track subscriptions
- Real-time events
- Participant information

---

## 🔍 What Backend Sends (From agent_worker.py)

### 1. Video Track
```python
# Backend code:
avatar = AvatarSession()
await avatar.start(session, room=ctx.room)

# What frontend receives:
# - Track Source: Track.Source.Camera
# - Real-time video of animated avatar
# - Lip movements synchronized to audio
```

### 2. Audio Track
```python
# Backend code:
custom_tts = elevenlabs.TTS(
    model="eleven_multilingual_v2",
    voice_id="nH3dKNst9otlofjj0qlP",
)

# What frontend receives:
# - Track Source: Track.Source.Microphone
# - High-quality TTS audio
# - Buffered for better quality
```

### 3. Transcriptions
```python
# Backend code:
room_output_options=RoomOutputOptions(transcription_enabled=True)

# What frontend receives:
# - RoomEvent.TranscriptionReceived events
# - Text of what agent is saying
# - Participant info and timestamps
```

---

## ❓ Questions for Backend Team

See `BACKEND_REQUIREMENTS.md` for full list. Key questions:

### 1. **Agent Participant Identity**
```typescript
// Frontend needs to know:
// What identity does the agent use?
const agentIdentity = "?"; // "agent", "map-assistant", etc.?
```

### 2. **LiveKit Server URL**
```typescript
// What WebSocket URL should we use in production?
const LIVEKIT_WS_URL = "wss://???";
```

### 3. **Avatalk Configuration**
```
- Is AVATALK_WS_URL configured in backend?
- Is the Avatalk service running?
- What video resolution/framerate does it send?
```

### 4. **Room Lifecycle**
```
- How are rooms created/destroyed?
- Should frontend generate room names or backend?
- Any naming conventions?
```

---

## 🐛 Troubleshooting

### Issue: No Video Track

**Symptoms:**
- AgentVideoView shows "Waiting for video..."
- Debug panel shows 0 video tracks
- Audio works fine

**Solutions:**

1. **Check Backend Logs:**
```bash
# Look for avatar initialization errors
tail -f backend.log | grep -i avatar
```

2. **Verify Environment:**
```bash
# In backend .env
echo $AVATALK_WS_URL  # Should be set
```

3. **Check Debug Panel:**
- Open debug panel (🐛 button)
- Look for "TrackPublished" events with kind: "video"
- Check if track shows "Subscribed: ❌"

4. **Backend Agent Status:**
```bash
# Make sure agent worker is running
python agent_worker.py dev
```

### Issue: No Transcriptions

**Symptoms:**
- Video and audio work
- No captions appear

**Solutions:**

1. **Check Backend Config:**
```python
# In agent_worker.py, verify:
room_output_options=RoomOutputOptions(transcription_enabled=True)
```

2. **Check Debug Panel:**
- Look for "TranscriptionReceived" events
- If missing, backend transcription isn't working

3. **Verify Deepgram:**
```bash
# In backend .env
echo $DEEPGRAM_API_KEY  # Should be set
```

### Issue: Agent Never Joins

**Symptoms:**
- Frontend connects
- No remote participant appears
- Debug panel shows "Participants: 1"

**Solutions:**

1. **Check Agent Worker:**
```bash
# Agent worker must be running
python agent_worker.py dev
```

2. **Check Room Name:**
```typescript
// Both frontend and backend must use same room name
// Frontend generates: "ava-talk-{uuid}"
// Backend should join automatically via WorkerType.ROOM
```

3. **Check LiveKit Dashboard:**
- Go to LiveKit Cloud dashboard
- Check if room was created
- Check if agent joined the room

---

## 📚 Additional Documentation

- `BACKEND_INTEGRATION_GUIDE.md` - Technical details of backend integration
- `BACKEND_REQUIREMENTS.md` - What we need from backend team
- `agent_worker.py` - Backend agent implementation

---

## 🎉 Summary of Changes

✅ **Added real video track support**
✅ **Added agent transcription listening**
✅ **Added debug panel for troubleshooting**
✅ **Updated UI layout for better UX**
✅ **Comprehensive logging throughout**
✅ **Backward compatible (falls back to animated avatar)**

Your frontend is now fully integrated with the backend agent! 🚀

