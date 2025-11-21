# Backend Integration Guide

## What the Backend Sends

### 1. **Video Track** 🎥
- **Source**: Avatalk avatar animation service
- **Content**: Real-time animated 3D/2D avatar with lip-sync
- **Format**: Standard LiveKit video track
- **Key Details**:
  - Synchronized to TTS audio
  - Lip movements match speech perfectly
  - Published as a remote video track to the room
  - Track source: `Track.Source.Camera` (from agent)

### 2. **Audio Track** 🔊
- **Source**: ElevenLabs TTS (voice ID: `nH3dKNst9otlofjj0qlp`)
- **Quality**: High-quality speech synthesis
- **Format**: PCM audio frames (processed at 16kHz mono internally, published at standard rates)
- **Key Details**:
  - Multilingual support (`eleven_multilingual_v2`)
  - Custom voice personality
  - Buffered playback (entire utterance sent at once for better quality)
  - Track source: `Track.Source.Microphone` (from agent)

### 3. **Transcriptions** 📝
- **Format**: Text transcripts via LiveKit transcription events
- **Content**: Real-time captions of what the agent is saying
- **Key Details**:
  - Enabled via `transcription_enabled=True`
  - Useful for accessibility and UI display
  - Emitted as room events

## Integration Steps for Your Frontend

### ❌ Current Issue
Your `AnimatedAvatar.tsx` component is currently using a **custom illustrated avatar** that animates based on audio levels. This is NOT rendering the actual video track from Avatalk.

### ✅ Solution Options

#### **Option 1: Replace with Real Video Track (Recommended)**
Replace your custom avatar with a VideoView to show the actual Avatalk avatar:

```typescript
import { VideoView, useTracks } from '@livekit/react-native';
import { Track } from 'livekit-client';

// Get the agent's video track
const videoTracks = useTracks([Track.Source.Camera], {
  onlySubscribed: true,
});

// Find the remote participant's video (agent)
const agentVideoTrack = videoTracks.find(
  track => track.participant.sid !== room.localParticipant?.sid
);

// Render the video
{agentVideoTrack && (
  <VideoView
    style={styles.avatar}
    videoTrack={agentVideoTrack.publication.videoTrack}
    mirror={false}
  />
)}
```

#### **Option 2: Keep Custom Avatar + Add Video Option**
Keep your illustrated avatar but add ability to switch to real video:

```typescript
const [useRealVideo, setUseRealVideo] = useState(false);

{useRealVideo ? (
  <VideoView videoTrack={agentVideoTrack} />
) : (
  <AnimatedAvatar name="Ava" />
)}
```

### 📦 What You Need to Add

#### 1. **Video Track Subscription**
Add to `CallScreen.tsx`:

```typescript
const videoTracks = useTracks([Track.Source.Camera], {
  onlySubscribed: true,
});
```

#### 2. **VideoView Component**
Create a new component `AgentVideoView.tsx`:

```typescript
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { VideoView, useTracks, useRoomContext } from '@livekit/react-native';
import { Track } from 'livekit-client';

export const AgentVideoView: React.FC = () => {
  const room = useRoomContext();
  
  // Subscribe to video tracks
  const videoTracks = useTracks([Track.Source.Camera], {
    onlySubscribed: true,
  });
  
  // Find the remote participant's video (the AI agent)
  const agentVideo = videoTracks.find(
    track => track.participant.sid !== room.localParticipant?.sid
  );
  
  if (!agentVideo?.publication?.videoTrack) {
    return (
      <View style={styles.placeholder}>
        <Text>Waiting for agent video...</Text>
      </View>
    );
  }
  
  return (
    <VideoView
      style={styles.video}
      videoTrack={agentVideo.publication.videoTrack}
      mirror={false}
      objectFit="cover"
    />
  );
};

const styles = StyleSheet.create({
  video: {
    width: 300,
    height: 300,
    borderRadius: 150,
    overflow: 'hidden',
  },
  placeholder: {
    width: 300,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
```

#### 3. **Transcript Display**
Add transcript listening to see what the agent is saying:

```typescript
import { RoomEvent } from 'livekit-client';

useEffect(() => {
  if (!room) return;
  
  const handleTranscription = (segments: any, participant: any, publication: any) => {
    console.log('Transcript:', segments.map(s => s.text).join(' '));
    // Update your UI with transcript
  };
  
  room.on(RoomEvent.TranscriptionReceived, handleTranscription);
  
  return () => {
    room.off(RoomEvent.TranscriptionReceived, handleTranscription);
  };
}, [room]);
```

## Backend Flow Diagram

```
User speaks → Mic Audio
                ↓
          LiveKit Room
                ↓
           Agent STT (Deepgram)
                ↓
           LLM (GPT-4)
                ↓
           TTS (ElevenLabs) ← Generates audio
                ↓
        ┌───────┴───────┐
        ↓               ↓
    Audio Track    Avatalk WS (receives audio)
        ↓               ↓
    LiveKit Room    Generates video with lip-sync
        ↓               ↓
    Your Phone ←  Video Track sent to LiveKit Room
```

## Key Technical Details

### Audio Processing in Backend
```python
# Backend resamples audio to 16kHz mono for Avatalk
if combined.sample_rate != 16000 or combined.num_channels != 1:
    resampler = rtc.AudioResampler(
        input_rate=combined.sample_rate,
        output_rate=16000,
        num_channels=1,
    )
```

### Synchronization
```python
# Backend buffers entire utterance before playing
async for frame in super().tts_node(text_stream, model_settings):
    frames.append(frame)

# Sends to Avatalk, waits for video to be ready
await ws.send_wav_segment(wav_bytes, 16000, 1)
await avatar.start_video_now()

# Then plays audio + video synchronized
for f in frames:
    await asyncio.sleep(max(0.0, f.duration))
    yield f
```

This ensures perfect lip-sync between audio and video!

## Next Steps

1. **Test with current setup**: Your audio should already be working
2. **Add VideoView**: Replace `AnimatedAvatar` with `AgentVideoView`  
3. **Test video rendering**: Verify you see the Avatalk avatar
4. **Add transcripts**: Display real-time captions
5. **Polish UI**: Style the video view to match your design

## Debugging Tips

```typescript
// Log all tracks to see what's available
useEffect(() => {
  if (!room) return;
  
  const logTracks = () => {
    room.remoteParticipants.forEach(participant => {
      console.log(`Participant: ${participant.identity}`);
      participant.videoTrackPublications.forEach(pub => {
        console.log(`  Video: ${pub.trackSid}, subscribed: ${pub.isSubscribed}`);
      });
      participant.audioTrackPublications.forEach(pub => {
        console.log(`  Audio: ${pub.trackSid}, subscribed: ${pub.isSubscribed}`);
      });
    });
  };
  
  room.on(RoomEvent.TrackSubscribed, logTracks);
  room.on(RoomEvent.TrackPublished, logTracks);
  
  return () => {
    room.off(RoomEvent.TrackSubscribed, logTracks);
    room.off(RoomEvent.TrackPublished, logTracks);
  };
}, [room]);
```

