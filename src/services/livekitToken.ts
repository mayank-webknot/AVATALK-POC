import Config from 'react-native-config';

interface AccessTokenOptions {
  roomName: string;
  participantName: string;
  participantIdentity?: string;
  metadata?: string;
}

export interface TokenResponse {
  token: string;
  wsUrl: string;
  roomName: string;
  expiresIn: number;
}

/**
 * Generate a LiveKit access token by calling the backend API (Production-Ready POST Endpoint)
 * Backend POST /api/livekit/token returns: { token, wsUrl, roomName, expiresIn }
 * This is the recommended production endpoint with full validation and error handling
 */
export const generateLiveKitToken = async (
  options: AccessTokenOptions,
): Promise<TokenResponse> => {
  const apiBaseUrl = Config.API_BASE_URL;

  // DEBUG: Log all Config values
  console.log('🔍 [DEBUG] All Config values:', JSON.stringify(Config, null, 2));
  console.log('🔍 [DEBUG] API_BASE_URL:', apiBaseUrl);

  if (!apiBaseUrl) {
    throw new Error(
      'API_BASE_URL must be set in .env file.\n\n' +
        'Make sure:\n' +
        '1. .env file exists in project root\n' +
        '2. File contains: API_BASE_URL=http://your-backend-url\n' +
        '3. Rebuild the app after changing .env (npm run ios or npm run android)\n\n' +
        'Example: API_BASE_URL=http://localhost:8000',
    );
  }

  // Construct the POST endpoint URL
  const endpointUrl = `${apiBaseUrl}/getAdvancedToken`;

  // Prepare request body
  const requestBody = {
    roomName: options.roomName,
    participantName: options.participantName,
    participantIdentity: options.participantIdentity || options.participantName,
    metadata: options.metadata || '',
  };

  // Debug logging
  console.log('Token Request:', {
    url: endpointUrl,
    method: 'POST',
    body: requestBody,
  });

  try {
    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      // Backend returns errors in FastAPI format
      const errorData = await response
        .json()
        .catch(() => ({ detail: 'Unknown error' }));

      let errorMessage = 'Unknown error';
      if (typeof errorData.detail === 'string') {
        errorMessage = errorData.detail;
      } else if (Array.isArray(errorData.detail)) {
        // Validation errors: [{ "loc": ["body", "field"], "msg": "...", "type": "..." }]
        errorMessage = errorData.detail
          .map((err: any) => `${err.loc?.join('.')}: ${err.msg}`)
          .join(', ');
      } else if (errorData.error) {
        errorMessage = errorData.error;
      }

      throw new Error(
        `Failed to generate token (${response.status}): ${errorMessage}`,
      );
    }

    const data: TokenResponse = await response.json();
    // data.token =
    //   'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1lIjoiSm9obiBEb2UiLCJtZXRhZGF0YSI6InVzZXJfdHlwZTpwYXJ0aWNpcGFudCIsInZpZGVvIjp7InJvb21DcmVhdGUiOmZhbHNlLCJyb29tQWRtaW4iOmZhbHNlLCJyb29tSm9pbiI6dHJ1ZSwicm9vbSI6Im1lZXRpbmctcm9vbS0xNiIsImNhblB1Ymxpc2giOnRydWUsImNhblN1YnNjcmliZSI6dHJ1ZSwiY2FuUHVibGlzaERhdGEiOnRydWV9LCJzdWIiOiJ1c2VyMTIzIiwiaXNzIjoiQVBJSk1jYkw3ZTd6UW1XIiwibmJmIjoxNzY1MzQ3MzgxLCJleHAiOjE3NjUzNjg5ODF9.aNLweirzZRGAG9ALAnmTmzEUEW9UrPuFZdyBlsPduI0';

    // const data = {
    //   token:
    //     'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1lIjoiSm9obiBEb2UiLCJtZXRhZGF0YSI6InVzZXJfdHlwZTpwYXJ0aWNpcGFudCIsInZpZGVvIjp7InJvb21DcmVhdGUiOmZhbHNlLCJyb29tQWRtaW4iOmZhbHNlLCJyb29tSm9pbiI6dHJ1ZSwicm9vbSI6Im1lZXRpbmctcm9vbS0xNiIsImNhblB1Ymxpc2giOnRydWUsImNhblN1YnNjcmliZSI6dHJ1ZSwiY2FuUHVibGlzaERhdGEiOnRydWV9LCJzdWIiOiJ1c2VyMTIzIiwiaXNzIjoiQVBJb2RnMmhldGJMQkYyIiwibmJmIjoxNzY1MzU5NjUwLCJleHAiOjE3NjUzODEyNTB9.LOsA-NLWwDPAuLLv0TiPtHz9wwB2IWHViywSeHGp95E',
    //   wsUrl: 'wss://career-connect-dev-2nyrogra.livekit.cloud',
    //   roomName: 'test-room',
    //   expiresIn: 21600,
    // };
    // Debug logging (showing FULL token for debugging)
    console.log('Token Response:', {
      hasToken: !!data.token,
      tokenLength: data.token?.length,
      token: data.token, // FULL token for debugging
      wsUrl: data.wsUrl,
      roomName: data.roomName,
      expiresIn: data.expiresIn,
    });

    // Also log as separate line for easy copying
    console.log('🎟️ Full JWT Token:', data.token);

    // Validate required fields from backend response
    if (!data.token) {
      throw new Error('Invalid response from server: token not found');
    }
    // if (!data.wsUrl) {
    //   throw new Error('Invalid response from server: wsUrl not found');
    // }
    // if (!data.roomName) {
    //   throw new Error('Invalid response from server: roomName not found');
    // }

    return data;
  } catch (error) {
    if (error instanceof Error) {
      // If it's a network error, provide helpful message
      if (
        error.message.includes('fetch') ||
        error.message.includes('Network')
      ) {
        throw new Error(
          `Failed to connect to backend API at ${apiBaseUrl}\n\n` +
            'Make sure:\n' +
            '1. Backend server is running on port 8000\n' +
            '2. API_BASE_URL is correct in .env file\n' +
            '   - iOS Simulator: http://localhost:8000\n' +
            '   - Physical device: http://192.168.x.x:8000\n' +
            '3. Backend has POST /api/livekit/token endpoint\n\n' +
            'Test with: curl -X POST http://localhost:8000/api/livekit/token \\\n' +
            '  -H "Content-Type: application/json" \\\n' +
            '  -d \'{"roomName":"test","participantName":"user"}\'',
        );
      }
      throw error;
    }
    throw new Error('Failed to generate token: Unknown error');
  }
};

/**
 * Generate a room name (can be random or user-provided)
 */
export const generateRoomName = (): string => {
  return `room-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};
