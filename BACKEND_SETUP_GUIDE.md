# Backend Setup Guide

## 📦 Backend Dependencies

Based on the `requirements.txt` file, here's what the backend uses:

### Core LiveKit Framework
```python
livekit==1.0.17              # LiveKit Python SDK
livekit-agents==1.2.16       # LiveKit Agents framework
livekit-api==1.0.7           # LiveKit API client
```

### AI Service Plugins
```python
livekit-plugins-elevenlabs==1.2.16   # Text-to-Speech (ElevenLabs)
livekit-plugins-deepgram==1.2.16     # Speech-to-Text (Deepgram)
livekit-plugins-openai==1.2.16       # Language Model (GPT-4)
```

### Custom Avatalk Plugin ⚠️
```python
# Custom fork - not available on PyPI
-e git+https://github.com/pramodshanmugam/agents.git@0717aa217505ec993bfe82107551450cb6ecbabd#egg=livekit_plugins_avatalk&subdirectory=livekit-plugins/livekit-plugins-avatalk
```

**Important:** This is a custom Avatalk plugin from a GitHub fork, not a standard LiveKit plugin.

### Supporting Libraries
```python
pillow==12.0.0        # Image processing for avatar frames
aiohttp==3.13.2       # Async HTTP client for Avatalk WebSocket
python-dotenv==1.2.1  # Environment variable management
```

---

## 🔌 How the Backend Works

### Architecture Flow

```
User Speech (Frontend)
    ↓
LiveKit Room (Audio Track)
    ↓
Backend Agent (agent_worker.py)
    ├─> Deepgram STT → Text
    ├─> OpenAI GPT-4 → Response
    ├─> ElevenLabs TTS → Audio
    └─> Avatalk Plugin
        ├─> Sends audio to Avatalk WebSocket Gateway
        ├─> Receives video frames
        └─> Publishes video track to LiveKit Room
    ↓
Frontend Receives:
    ├─> Audio Track (ElevenLabs voice)
    ├─> Video Track (Avatalk avatar)
    └─> Transcription (Agent speech text)
```

### Avatalk Plugin Flow

```python
# 1. Agent generates TTS audio
audio_frames = await tts.synthesize(text)

# 2. Plugin resamples to 16kHz mono for Avatalk
resampler = rtc.AudioResampler(
    input_rate=original_rate,
    output_rate=16000,
    num_channels=1,
)

# 3. Sends WAV audio to Avatalk WebSocket service
wav_bytes = combined_16k.to_wav_bytes()
await avatalk_ws.send_wav_segment(wav_bytes, 16000, 1)

# 4. Avatalk service generates lip-synced video frames
# 5. Plugin receives video frames via WebSocket
# 6. Plugin publishes video track to LiveKit room

# 7. Meanwhile, original audio plays to room
for frame in audio_frames:
    yield frame  # Plays to LiveKit room
```

---

## 🌐 Avatalk Service

### What is Avatalk?

Avatalk is a service that generates lip-synced avatar animations from audio input.

**How it works:**
1. Backend sends audio data via WebSocket
2. Avatalk analyzes audio and generates video frames
3. Mouth movements are synchronized to speech
4. Video frames are sent back via WebSocket
5. Backend publishes video to LiveKit room

### Required Configuration

```bash
# In backend .env
AVATALK_WS_URL=wss://your-avatalk-service.com/ws
```

**Questions for Backend Team:**
- Where is the Avatalk service hosted?
- What is the WebSocket URL?
- Is authentication required?
- What avatar model is being used?
- What video resolution/framerate?

---

## 🎙️ Audio & Video Synchronization

### How Backend Ensures Lip Sync

From `agent_worker.py`:

```python
class AvatalkTeeAgent(Agent):
    async def tts_node(self, text_stream, model_settings):
        # 1. Buffer entire utterance (accept latency for quality)
        frames: list[rtc.AudioFrame] = []
        async for frame in super().tts_node(text_stream, model_settings):
            frames.append(frame)
        
        # 2. Resample to 16kHz mono for Avatalk
        combined = rtc.combine_audio_frames(frames)
        combined_16k = resample_to_16khz_mono(combined)
        wav_bytes = combined_16k.to_wav_bytes()
        
        # 3. Send to Avatalk for video generation
        await ws.send_wav_segment(wav_bytes, 16000, 1)
        
        # 4. Wait for video to be ready
        await avatar.start_video_now()
        
        # 5. Play audio frames with natural pacing
        for f in frames:
            await asyncio.sleep(max(0.0, f.duration))
            yield f  # This plays to LiveKit room
```

**Key Points:**
- Audio is buffered completely before sending to Avatalk
- This adds latency but ensures perfect lip sync
- Video generation happens while audio is being processed
- Audio and video start playing simultaneously

---

## 🔑 Required API Keys

### Complete Environment Variables

```bash
# LiveKit Configuration
LIVEKIT_API_KEY=APIxxxxxxxxxxxxx
LIVEKIT_API_SECRET=secretxxxxxxxxxxxxx
LIVEKIT_WS_URL=wss://your-project.livekit.cloud

# ElevenLabs TTS
ELEVEN_API_KEY=sk_xxxxxxxxxxxxx
# Voice used: nH3dKNst9otlofjj0qlP (custom voice)

# OpenAI GPT-4
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx

# Deepgram STT
DEEPGRAM_API_KEY=xxxxxxxxxxxxx

# Avatalk Avatar Service
AVATALK_WS_URL=wss://avatalk-service.com/ws

# Optional: Avatalk Authentication
AVATALK_API_KEY=xxxxxxxxxxxxx  # If required
```

---

## 🚀 Running the Backend

### Installation

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env with your API keys
```

### Starting the Agent

```bash
# Development mode
python agent_worker.py dev

# Production mode
python agent_worker.py start
```

### What to Look For

When agent starts successfully, you should see:
```
INFO:avatalk-avatar-example:Agent worker started
INFO:livekit.agents:Worker registered with LiveKit server
INFO:avatalk-avatar-example:Waiting for rooms to join...
```

When a room is created:
```
INFO:avatalk-avatar-example:Joining room: ava-talk-xyz
INFO:avatalk-avatar-example:Connected to room
INFO:avatalk-avatar-example:Avatar session started
INFO:avatalk-avatar-example:Agent ready to respond
```

---

## 🔍 Verifying Backend is Working

### 1. Check Agent Status

```bash
# Agent should be running
ps aux | grep agent_worker.py

# Should show:
# python agent_worker.py dev
```

### 2. Check LiveKit Dashboard

Go to your LiveKit Cloud dashboard:
- Should show agent worker connected
- Check "Agents" section
- Verify agent is online and ready

### 3. Test Room Join

When frontend creates a room:
- Agent should automatically join
- Check backend logs for "Joining room" message
- Verify in LiveKit dashboard that agent participant appears

### 4. Check Video Track Publishing

In backend logs, look for:
```
INFO:avatalk-avatar-example:Publishing video track
INFO:livekit.agents:Track published: video
```

### 5. Test Avatalk Connection

Backend should log:
```
INFO:avatalk.ws_client:Connected to Avatalk service
INFO:avatalk.ws_client:WebSocket handshake successful
```

If you see errors:
```
ERROR:avatalk.ws_client:Failed to connect to Avatalk service
ERROR:avatalk.ws_client:Connection refused at wss://...
```
→ Check `AVATALK_WS_URL` and verify service is running

---

## ⚠️ Common Backend Issues

### Issue 1: Custom Plugin Installation Fails

**Symptoms:**
```
ERROR: Could not find a version that satisfies the requirement livekit-plugins-avatalk
```

**Solution:**
```bash
# Install from GitHub explicitly
pip install git+https://github.com/pramodshanmugam/agents.git@0717aa217505ec993bfe82107551450cb6ecbabd#subdirectory=livekit-plugins/livekit-plugins-avatalk
```

### Issue 2: Avatalk Connection Failed

**Symptoms:**
```
ERROR: Failed to connect to Avatalk WebSocket
```

**Check:**
1. Is `AVATALK_WS_URL` set in `.env`?
2. Is the Avatalk service running?
3. Can you reach it from your network?
4. Does it require authentication?

**Debug:**
```bash
# Test WebSocket connection
python -c "import asyncio; import aiohttp; asyncio.run(aiohttp.ClientSession().ws_connect('${AVATALK_WS_URL}'))"
```

### Issue 3: No Video Track Published

**Symptoms:**
- Audio works
- Agent joins room
- No video track appears

**Check:**
1. Backend logs for avatar initialization errors
2. Avatalk WebSocket connection status
3. Video track publishing logs

**Debug in agent_worker.py:**
```python
# Add more logging
logger.info(f"Avatar started: {avatar}")
logger.info(f"Video track published: {avatar.video_track}")
```

### Issue 4: API Key Issues

**Symptoms:**
```
ERROR: Unauthorized - API key invalid
```

**Check each API key:**
```bash
# Test ElevenLabs
curl -H "xi-api-key: $ELEVEN_API_KEY" https://api.elevenlabs.io/v1/voices

# Test OpenAI
curl -H "Authorization: Bearer $OPENAI_API_KEY" https://api.openai.com/v1/models

# Test Deepgram
curl -H "Authorization: Token $DEEPGRAM_API_KEY" https://api.deepgram.com/v1/keys
```

---

## 📊 Backend Performance Expectations

### Typical Latencies

- **User speech → STT**: 200-500ms (Deepgram)
- **LLM processing**: 500-2000ms (GPT-4)
- **TTS generation**: 500-1500ms (ElevenLabs)
- **Video generation**: 800-2000ms (Avatalk)
- **Total response time**: 2-5 seconds

### Network Requirements

- **Outbound to LiveKit**: 1-2 Mbps (for video publishing)
- **Outbound to Avatalk**: 200-500 Kbps (for audio upload)
- **Inbound from Avatalk**: 1-3 Mbps (for video frames)

---

## 🔗 Integration Points

### Frontend → Backend

1. **Token Generation**
   - Frontend requests: `POST /token`
   - Backend returns: `{token, wsUrl, roomName}`

2. **Room Creation**
   - Frontend creates room with token
   - Backend agent auto-joins (WorkerType.ROOM)

### Backend → Avatalk Service

1. **WebSocket Connection**
   - Backend opens WS to `AVATALK_WS_URL`
   - Sends audio segments as WAV bytes
   - Receives video frame data

2. **Data Format**
   ```json
   // Backend → Avatalk
   {
     "type": "audio",
     "data": "<base64_wav>",
     "sample_rate": 16000,
     "channels": 1
   }
   
   // Avatalk → Backend
   {
     "type": "video_frame",
     "data": "<base64_image>",
     "timestamp": 1234567890
   }
   ```

### Backend → LiveKit Room

1. **Audio Track**
   - Format: PCM 16-bit
   - Published to room continuously

2. **Video Track**
   - Format: H.264 or VP8
   - Published frame-by-frame from Avatalk

3. **Transcriptions**
   - Sent via `TranscriptionSegment` objects
   - Includes text, timestamp, final flag

---

## 📝 Questions for Backend Team

To complete the integration, we need to know:

1. **Avatalk Service Details**
   - [ ] What is the Avatalk WebSocket URL?
   - [ ] Is it hosted internally or external service?
   - [ ] Does it require authentication?
   - [ ] What avatar model is being used?

2. **Video Configuration**
   - [ ] What resolution is the video? (e.g., 512x512, 1024x1024)
   - [ ] What framerate? (e.g., 24fps, 30fps)
   - [ ] What codec? (H.264, VP8, VP9?)

3. **Deployment**
   - [ ] Where is agent_worker.py deployed?
   - [ ] How is it run? (Docker, systemd, PM2?)
   - [ ] How to check if it's running?

4. **Monitoring**
   - [ ] Any logging service? (CloudWatch, Datadog?)
   - [ ] How to check agent health?
   - [ ] Any metrics/dashboards?

---

## ✅ Backend Verification Checklist

Before testing with frontend:

- [ ] All dependencies installed (`pip install -r requirements.txt`)
- [ ] All API keys set in `.env`
- [ ] Avatalk service reachable
- [ ] Agent worker running (`python agent_worker.py dev`)
- [ ] Agent registered with LiveKit server
- [ ] Test agent joins a room successfully
- [ ] Video track publishes correctly
- [ ] Audio track publishes correctly
- [ ] Transcriptions are generated

---

## 🎯 Next Steps

1. Get Avatalk service URL from backend team
2. Verify all API keys are valid
3. Run backend agent
4. Test with frontend
5. Check debug panel for track status
6. Verify video/audio/transcriptions work

See `FRONTEND_CHANGES_SUMMARY.md` for testing from frontend side.

