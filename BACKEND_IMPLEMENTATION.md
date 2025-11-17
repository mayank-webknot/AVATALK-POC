# Backend Implementation Guide: LiveKit Token Generation

## Cursor Prompt for Backend

```
Implement a LiveKit JWT token generation endpoint for the interview/video call service.

REQUIREMENTS:
1. Create a POST endpoint: `/api/livekit/token` (or `/api/interview/token` based on your API structure)
2. Accept request body with:
   - roomName: string (required)
   - participantName: string (required)
   - participantIdentity?: string (optional, defaults to participantName)
   - metadata?: string (optional)
3. Generate a LiveKit JWT access token using the LiveKit Server SDK
4. Return the token as JSON: { "token": "eyJhbGc..." }

TECHNICAL DETAILS:
- Use the official LiveKit Server SDK for your backend language:
  * Node.js: `livekit-server-sdk` package
  * Python: `livekit` package
  * Go: `github.com/livekit/protocol` package
- Token should include:
  * exp: expiration (6 hours from now)
  * iss: API key (from environment)
  * sub: participant identity
  * iat: issued at time
  * nbf: not before time
  * video grant with: room, roomJoin, canPublish, canSubscribe, canPublishData
  * metadata: optional metadata string
  * name: participant name

ENVIRONMENT VARIABLES NEEDED:
- LIVEKIT_API_KEY: Your LiveKit API key
- LIVEKIT_API_SECRET: Your LiveKit API secret
- LIVEKIT_WS_URL: WebSocket URL (optional, for reference)

EXAMPLE IMPLEMENTATION (Node.js/Express):
```javascript
const { AccessToken, VideoGrant } = require('livekit-server-sdk');

app.post('/api/livekit/token', async (req, res) => {
  try {
    const { roomName, participantName, participantIdentity, metadata } = req.body;
    
    if (!roomName || !participantName) {
      return res.status(400).json({ error: 'roomName and participantName are required' });
    }

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret) {
      return res.status(500).json({ error: 'LiveKit credentials not configured' });
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity: participantIdentity || participantName,
      ttl: '6h',
    });

    const grant = new VideoGrant({
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    at.addGrant(grant);
    
    if (metadata) {
      at.metadata = metadata;
    }

    if (participantName) {
      at.name = participantName;
    }

    const token = await at.toJwt();

    res.json({ token });
  } catch (error) {
    console.error('Error generating token:', error);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});
```

EXAMPLE IMPLEMENTATION (Python/FastAPI):
```python
from livekit import api
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os

app = FastAPI()

class TokenRequest(BaseModel):
    roomName: str
    participantName: str
    participantIdentity: str | None = None
    metadata: str | None = None

@app.post("/api/livekit/token")
async def generate_token(request: TokenRequest):
    api_key = os.getenv("LIVEKIT_API_KEY")
    api_secret = os.getenv("LIVEKIT_API_SECRET")
    
    if not api_key or not api_secret:
        raise HTTPException(status_code=500, detail="LiveKit credentials not configured")
    
    token = api.AccessToken(api_key, api_secret) \
        .with_identity(request.participantIdentity or request.participantName) \
        .with_name(request.participantName) \
        .with_ttl("6h") \
        .with_grants(api.VideoGrants(
            room_join=True,
            room=request.roomName,
            can_publish=True,
            can_subscribe=True,
            can_publish_data=True,
        ))
    
    if request.metadata:
        token.with_metadata(request.metadata)
    
    return {"token": token.to_jwt()}
```

SECURITY CONSIDERATIONS:
- Add authentication middleware to verify the user is logged in
- Optionally validate roomName and participantName (sanitize, check permissions)
- Rate limit this endpoint to prevent abuse
- Log token generation for audit purposes
- Never expose API secret in client code or logs

ERROR HANDLING:
- Return 400 for missing required fields
- Return 500 for server errors (missing config, token generation failures)
- Return 401 if user is not authenticated (if you add auth middleware)
```

## Backend .env File

Add these to your backend `.env` file:

```env
# LiveKit Configuration
LIVEKIT_API_KEY=your-api-key-here
LIVEKIT_API_SECRET=your-api-secret-here
LIVEKIT_WS_URL=wss://your-project.livekit.cloud
```

**Where to get these values:**
1. Go to https://cloud.livekit.io
2. Navigate to Settings → API Keys
3. Copy the API Key and API Secret
4. Copy the WebSocket URL from your project dashboard

## Backend Package Installation

### Node.js/Express:
```bash
npm install livekit-server-sdk
```

### Python/FastAPI:
```bash
pip install livekit
```

### Go:
```bash
go get github.com/livekit/protocol
```

## Testing the Endpoint

Test with curl:
```bash
curl -X POST http://localhost:3000/api/livekit/token \
  -H "Content-Type: application/json" \
  -d '{
    "roomName": "test-room",
    "participantName": "Test User",
    "participantIdentity": "user-123"
  }'
```

Expected response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

