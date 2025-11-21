#!/bin/bash

echo "🔧 Fixing iOS Simulator Network Configuration"
echo "============================================="
echo ""

cd /Users/mayankmishra/Developer/AvaTalkPOC

# Backup .env
if [ -f .env ]; then
    echo "📦 Backing up .env to .env.backup..."
    cp .env .env.backup
    echo "   ✅ Backup created"
else
    echo "⚠️  No .env file found! Creating one..."
fi

# Update or create .env for iOS Simulator
echo ""
echo "📝 Updating .env for iOS Simulator..."
cat > .env << 'EOF'
# Backend URL - iOS Simulator uses localhost
API_BASE_URL=http://localhost:8000

# LiveKit WebSocket URL (from backend agent logs)
LIVEKIT_WS_URL=wss://cenomipoc-2d7h8693.livekit.cloud
EOF

echo "   ✅ .env updated"
echo ""

# Show the contents
echo "📄 New .env contents:"
cat .env
echo ""

# Instructions
echo "============================================="
echo "✅ Configuration updated for iOS Simulator!"
echo ""
echo "⚠️  IMPORTANT: You MUST rebuild the app:"
echo ""
echo "   npm run ios"
echo ""
echo "Or if already built:"
echo "   1. Stop the app"
echo "   2. Run: npm run ios"
echo "   3. Wait for rebuild to complete"
echo ""
echo "Then test again! 🚀"
echo ""
echo "============================================="
echo ""
echo "📝 Notes:"
echo "   - iOS Simulator: Use localhost:8000"
echo "   - Physical iPhone: Use 192.168.0.132:8000"
echo "   - Android Emulator: Use 10.0.2.2:8000"
echo ""
echo "To restore backup:"
echo "   mv .env.backup .env && npm run ios"
echo ""

