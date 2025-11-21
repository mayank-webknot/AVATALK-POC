#!/bin/bash

# Backend Testing Script
# Run this to verify your backend is properly configured

BACKEND_URL="http://192.168.0.132:8000"

echo "🧪 Testing Backend Connection..."
echo "================================"
echo ""

# Test 1: Health Check
echo "1️⃣  Testing Health Endpoint"
echo "   GET $BACKEND_URL/health"
echo ""
response=$(curl -s -w "\n%{http_code}" "$BACKEND_URL/health")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo "   ✅ Health check passed"
    echo "   Response: $body"
else
    echo "   ❌ Health check failed (HTTP $http_code)"
    echo "   Response: $body"
fi
echo ""

# Test 2: Root Endpoint
echo "2️⃣  Testing Root Endpoint"
echo "   GET $BACKEND_URL/"
echo ""
response=$(curl -s -w "\n%{http_code}" "$BACKEND_URL/")
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo "   ✅ Root endpoint accessible"
    echo "   Response: $body"
else
    echo "   ❌ Root endpoint failed (HTTP $http_code)"
    echo "   Response: $body"
fi
echo ""

# Test 3: Token Endpoint
echo "3️⃣  Testing LiveKit Token Endpoint"
echo "   POST $BACKEND_URL/api/livekit/token"
echo ""
response=$(curl -s -w "\n%{http_code}" -X POST "$BACKEND_URL/api/livekit/token" \
  -H "Content-Type: application/json" \
  -d '{
    "roomName": "test-room",
    "participantName": "test-user",
    "participantIdentity": "test-user-123",
    "metadata": ""
  }')
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" = "200" ]; then
    echo "   ✅ Token endpoint working!"
    echo "   Response: $body" | jq '.' 2>/dev/null || echo "   Response: $body"
    echo ""
    echo "   📝 Checking response structure..."
    
    # Check if response has required fields
    has_token=$(echo "$body" | jq -r '.token' 2>/dev/null)
    has_wsUrl=$(echo "$body" | jq -r '.wsUrl' 2>/dev/null)
    has_roomName=$(echo "$body" | jq -r '.roomName' 2>/dev/null)
    
    if [ "$has_token" != "null" ] && [ "$has_token" != "" ]; then
        echo "   ✅ token field present"
    else
        echo "   ❌ token field missing"
    fi
    
    if [ "$has_wsUrl" != "null" ] && [ "$has_wsUrl" != "" ]; then
        echo "   ✅ wsUrl field present: $has_wsUrl"
    else
        echo "   ❌ wsUrl field missing"
    fi
    
    if [ "$has_roomName" != "null" ] && [ "$has_roomName" != "" ]; then
        echo "   ✅ roomName field present"
    else
        echo "   ❌ roomName field missing"
    fi
else
    echo "   ❌ Token endpoint failed (HTTP $http_code)"
    echo "   Response: $body"
    echo ""
    echo "   ⚠️  This endpoint is required for frontend to work!"
    echo "   Expected endpoint: POST /api/livekit/token"
    echo ""
    echo "   If you see 404, your backend might have a different endpoint."
    echo "   Check your backend code for the token generation endpoint."
fi
echo ""

# Summary
echo "================================"
echo "📊 Test Summary"
echo "================================"
echo ""

if [ "$http_code" = "200" ]; then
    echo "✅ Backend is properly configured!"
    echo ""
    echo "Next steps:"
    echo "1. Make sure agent_worker.py is running"
    echo "2. Rebuild your React Native app: npm run ios"
    echo "3. Test connection in the app"
    echo "4. Use debug panel (🐛 button) to verify"
else
    echo "⚠️  Backend needs configuration"
    echo ""
    echo "Issues found:"
    echo "- Token endpoint may not exist or has wrong path"
    echo "- Check backend implementation"
    echo ""
    echo "Required: POST /api/livekit/token"
    echo "Should return:"
    echo '  {
    "token": "...",
    "wsUrl": "wss://...",
    "roomName": "...",
    "expiresIn": 3600
  }'
fi
echo ""

