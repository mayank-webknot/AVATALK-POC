# Environment Variables Setup

## Frontend (.env file)

Create or update `.env` file in the **React Native project root**:

```env
# Backend API Configuration
API_BASE_URL=http://localhost:8000
# Or for production: API_BASE_URL=https://api.yourapp.com
# Note: Backend returns wsUrl in the token response, so LIVEKIT_WS_URL is optional
```

**Changes from previous setup:**
- ❌ **REMOVED**: `LIVEKIT_API_KEY` (no longer needed in frontend)
- ❌ **REMOVED**: `LIVEKIT_API_SECRET` (no longer needed in frontend - stays on backend)
- ❌ **REMOVED**: `LIVEKIT_WS_URL` (now comes from backend response, optional in frontend)
- ✅ **ADDED**: `API_BASE_URL` (your backend server URL - **REQUIRED**)

## Backend (.env file)

Create or update `.env` file in your **backend project root**:

```env
# LiveKit Configuration (keep these SECRET on backend only)
LIVEKIT_API_KEY=your-api-key-here
LIVEKIT_API_SECRET=your-api-secret-here
LIVEKIT_WS_URL=wss://your-project.livekit.cloud
```

**Where to get LiveKit credentials:**
1. Go to https://cloud.livekit.io
2. Navigate to Settings → API Keys
3. Copy the API Key and API Secret
4. Copy the WebSocket URL from your project dashboard

## Security Notes

### ✅ DO:
- Keep `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` **ONLY** in backend `.env`
- Add backend `.env` to `.gitignore`
- Use environment variables in production (not hardcoded values)
- Add authentication to your backend token endpoint

### ❌ DON'T:
- Never commit `.env` files to git
- Never expose `LIVEKIT_API_SECRET` in frontend code
- Never log API secrets in console or logs
- Never share API secrets in client-side code

## After Updating .env

### Frontend (React Native):
```bash
# Rebuild the app to pick up new environment variables
yarn android
# or
yarn ios
```

### Backend:
```bash
# Restart your backend server
# The server will automatically reload .env on restart
```

## Testing

1. **Backend**: Test the token endpoint:
   ```bash
   curl -X POST http://localhost:8000/api/livekit/token \
     -H "Content-Type: application/json" \
     -d '{"roomName": "test", "participantName": "Test User"}'
   ```
   
   Expected response:
   ```json
   {
     "token": "eyJhbGc...",
     "wsUrl": "wss://your-project.livekit.cloud",
     "roomName": "test",
     "expiresIn": 21600
   }
   ```

2. **Frontend**: Make sure `API_BASE_URL` points to your backend server (e.g., `http://localhost:8000`)

3. **Note**: The `wsUrl` is now returned by the backend API, so you don't need to configure it in the frontend `.env` file

