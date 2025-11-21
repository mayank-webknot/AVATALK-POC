# Backend Requirements & Configuration Guide

## Overview
This document outlines what information and configuration the frontend needs from the backend to properly integrate with the agent_worker.py.

---

## ✅ What We Need From Backend

### 1. **Environment Variables**

The backend requires these environment variables (check your `.env` file):

```bash
# LiveKit Configuration
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
LIVEKIT_WS_URL=wss://your-livekit-server.com

# ElevenLabs TTS
ELEVEN_API_KEY=your_elevenlabs_api_key

# Avatalk Avatar Service
AVATALK_WS_URL=wss://your-avatalk-service.com

# OpenAI (for LLM)
OPENAI_API_KEY=your_openai_api_key

# Deepgram (for STT)
DEEPGRAM_API_KEY=your_deepgram_api_key
```

### 2. **LiveKit Server Details**

**Question for Backend Team:**
- What is the LiveKit server WebSocket URL? (e.g., `wss://your-livekit.cloud.livekit.io`)
- Is it a LiveKit Cloud instance or self-hosted?
- What region is it in?

**Current Frontend Config:**
```typescript
// From livekitToken.ts
const LIVEKIT_API_URL = 'http://localhost:7860'; // Token generation endpoint
```

### 3. **Room Naming Convention**

**Question for Backend Team:**
- How are room names generated?
- Is there a specific format? (e.g., `map-museum-{uuid}`, `agent-session-{timestamp}`)
- Should the frontend generate the room name or receive it from backend?

**Current Frontend Behavior:**
- Frontend generates UUID-based room names
- Backend worker joins the room using the same name

### 4. **Participant Identity**

**Question for Backend Team:**
- What identity does the agent use when joining the room?
- Is it always the same (e.g., `"agent"`, `"map-museum-assistant"`)?
- How can we distinguish the agent from other participants?

**What Frontend Needs to Know:**
```typescript
// Frontend needs to identify which participant is the agent
const agentVideoTrack = videoTracks.find(
  track => track.participant.identity === 'AGENT_IDENTITY_HERE'
);
```

### 5. **Video Track Configuration**

**Question for Backend Team:**
- What resolution/framerate does the Avatalk video stream use?
- Is the video track always published immediately on agent join?
- What is the expected video track source? (`Track.Source.Camera`)
- **What is the Avatalk WebSocket gateway URL?** (AVATALK_WS_URL)

**Backend Config from agent_worker.py:**
```python
avatar = AvatarSession()
await avatar.start(session, room=ctx.room)
```

**Avatalk Plugin Details:**
- Custom plugin from: `https://github.com/pramodshanmugam/agents.git`
- Commit: `0717aa217505ec993bfe82107551450cb6ecbabd`
- Uses `aiohttp` for WebSocket connection to Avatalk service
- Processes video frames using `pillow` (PIL)

### 6. **Audio Track Configuration**

**Backend Config from agent_worker.py:**
```python
custom_tts = elevenlabs.TTS(
    model="eleven_multilingual_v2",
    voice_id="nH3dKNst9otlofjj0qlP",  # Custom voice
    api_key=elevenlabs_api_key,
)
```

**What Frontend Receives:**
- High-quality audio track
- Track source: `Track.Source.Microphone`
- Audio is buffered (entire utterance played at once)

### 7. **Transcription Configuration**

**Backend Config:**
```python
room_output_options=RoomOutputOptions(transcription_enabled=True)
```

**Frontend Expectation:**
- `RoomEvent.TranscriptionReceived` events with agent speech text
- Segments include `text`, `final` flag, and participant info

---

## 🔧 Backend Configuration Checklist

### Backend Dependencies (from requirements.txt)

```python
# Core LiveKit Agent Framework
livekit==1.0.17
livekit-agents==1.2.16
livekit-api==1.0.7

# LiveKit Plugins
livekit-plugins-avatalk (custom from GitHub)
livekit-plugins-elevenlabs==1.2.16  # TTS
livekit-plugins-deepgram==1.2.16     # STT
livekit-plugins-openai==1.2.16       # LLM

# Avatar Processing
pillow==12.0.0        # Image processing
aiohttp==3.13.2       # WebSocket client for Avatalk
```

**⚠️ Important Note:**
The Avatalk plugin is a **custom fork** from GitHub, not a standard LiveKit plugin:
```
git+https://github.com/pramodshanmugam/agents.git@0717aa217505ec993bfe82107551450cb6ecbabd
```

### Required Backend Setup

- [ ] **LiveKit Agent Running**: Deploy and run `agent_worker.py` with LiveKit Agents SDK v1.2.16
- [ ] **Custom Avatalk Plugin**: Install from GitHub (see requirements.txt)
- [ ] **Avatalk Service**: Configure `AVATALK_WS_URL` to point to Avatalk WebSocket gateway
- [ ] **ElevenLabs Voice**: Verify voice ID `nH3dKNst9otlofjj0qlP` is accessible
- [ ] **Room Creation**: Backend should join rooms when frontend creates them
- [ ] **Video Publishing**: Avatalk avatar video track should publish automatically
- [ ] **Audio Publishing**: ElevenLabs TTS audio should publish automatically
- [ ] **Transcriptions**: Enable `transcription_enabled=True` in room output options

### Backend Worker Type

From `agent_worker.py`:
```python
WorkerOptions(
    entrypoint_fnc=entrypoint,
    worker_type=WorkerType.ROOM  # Joins any room that's created
)
```

This means the agent automatically joins rooms. The frontend needs to:
1. Generate a unique room name
2. Get a token for that room
3. Join the room
4. Agent will automatically join the same room

---

## 🚀 Integration Flow

### Step-by-Step Connection Flow

```
1. Frontend generates room name (UUID)
   └─> "ava-talk-123e4567-e89b-12d3-a456-426614174000"

2. Frontend requests token from backend
   └─> POST http://localhost:7860/token
       {
         "identity": "user-device-id",
         "room": "ava-talk-123e4567-e89b-12d3-a456-426614174000"
       }

3. Backend generates LiveKit token
   └─> Returns { token: "eyJhbG...", wsUrl: "wss://..." }

4. Frontend connects to LiveKit room
   └─> Uses token to establish WebSocket connection

5. Backend agent worker detects room creation
   └─> Automatically joins the same room

6. Agent publishes tracks
   ├─> Video track (Avatalk avatar)
   ├─> Audio track (ElevenLabs TTS)
   └─> Transcription data

7. Frontend subscribes to tracks
   ├─> Renders agent video in AgentVideoView
   ├─> Plays agent audio automatically
   └─> Displays transcriptions in TranscriptPanel
```

---

## 📊 Expected Data Flow

### Agent → Frontend

#### Video Track
```typescript
{
  kind: "video",
  source: Track.Source.Camera,
  participant: {
    identity: "agent" // or custom identity
    name: "MAP Museum Assistant"
  },
  publication: {
    isSubscribed: true,
    isMuted: false,
    track: VideoTrack // Avatalk avatar video
  }
}
```

#### Audio Track
```typescript
{
  kind: "audio",
  source: Track.Source.Microphone,
  participant: {
    identity: "agent"
  },
  publication: {
    isSubscribed: true,
    isMuted: false,
    track: AudioTrack // ElevenLabs TTS
  }
}
```

#### Transcription Events
```typescript
RoomEvent.TranscriptionReceived
{
  segments: [
    {
      text: "Welcome to the Museum of Art & Photography!",
      final: true
    }
  ],
  participant: {
    identity: "agent",
    name: "MAP Museum Assistant"
  }
}
```

### Frontend → Agent

#### User Audio
```typescript
{
  kind: "audio",
  source: Track.Source.Microphone,
  // User's microphone input
}
```

---

## 🐛 Debugging Tools

### Frontend Debug Panel

The frontend now includes a debug panel (press 🐛 button) that shows:
- Room connection state
- All participants and their SIDs
- Video tracks (subscribed, muted, enabled state)
- Audio tracks (subscribed, muted state)
- Recent room events log

### Backend Logs to Check

When debugging, check these backend logs:

```python
# In agent_worker.py, look for:
logger.info("Agent connected to room: %s", ctx.room.name)
logger.info("Avatar session started")
logger.info("Audio frame sent to Avatalk")
logger.info("Video track published")
```

---

## ⚠️ Common Issues & Solutions

### Issue 1: No Video Track Appears

**Symptoms:**
- Audio works but no video
- AgentVideoView shows "Waiting for video..."

**Backend Checks:**
- Is `AVATALK_WS_URL` configured correctly?
- Is Avatalk service running and accessible?
- Check backend logs for avatar initialization errors

**Frontend Debug:**
```typescript
// In DebugPanel, check:
// - Video tracks count should be > 0
// - Track should show isSubscribed: true
// - Track should show isMuted: false
```

### Issue 2: No Transcriptions

**Symptoms:**
- Video and audio work but no captions
- TranscriptPanel shows "Waiting for agent to speak..."

**Backend Checks:**
- Verify `transcription_enabled=True` in RoomOutputOptions
- Check if STT (Deepgram) is properly configured
- Verify `DEEPGRAM_API_KEY` is set

**Frontend Debug:**
```typescript
// In DebugPanel event log, look for:
// "TranscriptionReceived" events
```

### Issue 3: Agent Doesn't Join Room

**Symptoms:**
- Frontend connects but no remote participant appears
- No audio/video tracks from agent

**Backend Checks:**
- Is agent_worker.py running? (`python agent_worker.py dev`)
- Check LiveKit dashboard to see if agent joined room
- Verify room name matches between frontend and backend

---

## 📝 Configuration Example

### Backend `.env` (Example)
```bash
# LiveKit
LIVEKIT_API_KEY=APIxxxxxxxxxxxxx
LIVEKIT_API_SECRET=secretxxxxxxxxxxxxx
LIVEKIT_WS_URL=wss://your-project.livekit.cloud

# AI Services
ELEVEN_API_KEY=sk_xxxxxxxxxxxxx
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx
DEEPGRAM_API_KEY=xxxxxxxxxxxxx

# Avatalk
AVATALK_WS_URL=wss://avatalk.example.com/ws
```

### Frontend `.env` (Example)
```bash
# LiveKit Token Service
LIVEKIT_TOKEN_URL=http://localhost:7860/token

# Optional: Override LiveKit URL
LIVEKIT_WS_URL=wss://your-project.livekit.cloud
```

---

## 🎯 Next Steps for Backend Team

Please provide:

1. **Production LiveKit Server URL**
   - What WebSocket URL should frontend use in production?

2. **Agent Identity Convention**
   - What participant identity does the agent use?
   - Should we filter by identity or by "is remote participant"?

3. **Room Lifecycle**
   - Should rooms be deleted after session ends?
   - Any room name restrictions or requirements?

4. **Error Handling**
   - What errors might the agent throw?
   - How should frontend handle agent disconnection?

5. **Performance Expectations**
   - Expected latency for first video frame?
   - Expected latency for agent response?
   - Typical session duration?

---

## 📚 References

- [LiveKit Agents Documentation](https://docs.livekit.io/agents/)
- [LiveKit React Native SDK](https://docs.livekit.io/realtime/client-sdks/react-native/)
- [Agent Worker Implementation](./agent_worker.py)
- [Frontend Integration Guide](./BACKEND_INTEGRATION_GUIDE.md)

