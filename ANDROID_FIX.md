# 🤖 Android Network Error Fix

## ❌ **The Error:**
```
Network request failed
http://10.0.2.2:8081/index.bundle
```

## 🔍 **Root Cause:**
Android is trying to connect to `10.0.2.2:8081` (Metro bundler) but also **your backend API** needs special configuration for Android emulator.

---

## ✅ **Fixes Needed:**

### **Fix 1: Check Your Backend URL**

**For Android Emulator:**
- `localhost` doesn't work
- `127.0.0.1` doesn't work
- **Use**: `10.0.2.2` (special Android emulator address)

**Check your `.env` file:**
```bash
# iOS (works with localhost):
API_BASE_URL=http://localhost:8000

# Android (needs 10.0.2.2):
API_BASE_URL=http://10.0.2.2:8000
```

---

### **Fix 2: Use Your Computer's IP Address (Better Solution)**

**Find your IP:**
```bash
# On Mac:
ifconfig | grep "inet " | grep -v 127.0.0.1

# Look for something like: 192.168.1.xxx
```

**Update `.env`:**
```bash
# Works for BOTH iOS and Android:
API_BASE_URL=http://192.168.1.xxx:8000
```

---

### **Fix 3: Make Sure Backend is Running**

```bash
# Check if backend is accessible:
curl http://localhost:8000/health

# Or:
curl http://10.0.2.2:8000/health  # From Android perspective
```

---

### **Fix 4: Rebuild After Changing .env**

```bash
# IMPORTANT: .env changes require rebuild!

# For Android:
cd /Users/mayankmishra/Developer/AvaTalkPOC
yarn android

# Clean build if needed:
cd android
./gradlew clean
cd ..
yarn android
```

---

## 🎯 **Recommended Setup:**

**`.env` file:**
```bash
# Use your computer's local IP (works for both iOS and Android)
API_BASE_URL=http://192.168.1.100:8000  # Replace with YOUR IP

# Don't include these anymore (handled by backend):
# LIVEKIT_WS_URL=...
# LIVEKIT_API_KEY=...
```

---

## 🧪 **Testing Steps:**

### **1. Find Your IP:**
```bash
ipconfig getifaddr en0  # Mac WiFi
# or
ipconfig getifaddr en1  # Mac Ethernet
```

### **2. Update .env:**
```bash
API_BASE_URL=http://YOUR_IP_HERE:8000
```

### **3. Restart Backend:**
```bash
# Make sure backend listens on 0.0.0.0 (not just localhost)
# In your backend code:
uvicorn main:app --host 0.0.0.0 --port 8000
```

### **4. Rebuild App:**
```bash
yarn android
```

### **5. Test:**
```
1. Open app on Android
2. Enter room name
3. Click Join
4. Should connect!
```

---

## 🐛 **Debugging Android Connection:**

### **Check Metro Bundler:**
```bash
# Should see:
Metro waiting on http://10.0.2.2:8081
```

### **Check Backend Reachability:**
From your computer:
```bash
# Test localhost:
curl http://localhost:8000/health

# Test IP:
curl http://YOUR_IP:8000/health
```

### **Check Firewall:**
```bash
# Make sure port 8000 is not blocked
# On Mac, check System Preferences → Security & Privacy → Firewall
```

---

## 📱 **Android Emulator vs Real Device:**

| Type | Backend URL |
|------|-------------|
| **Android Emulator** | `http://10.0.2.2:8000` |
| **Real Android Device** | `http://YOUR_IP:8000` |
| **iOS Simulator** | `http://localhost:8000` or `http://YOUR_IP:8000` |
| **Real iOS Device** | `http://YOUR_IP:8000` |

**Best Practice:** Use `http://YOUR_IP:8000` for everything (works everywhere!)

---

## ✅ **Quick Fix Checklist:**

- [ ] Backend is running on `0.0.0.0:8000`
- [ ] `.env` has correct `API_BASE_URL`
- [ ] `.env` uses IP address (not localhost) for Android
- [ ] Rebuilt app after changing `.env`
- [ ] Backend is accessible from your IP
- [ ] Firewall allows connections on port 8000

---

## 🚀 **After Fixing:**

```bash
# 1. Update .env
echo "API_BASE_URL=http://YOUR_IP:8000" > .env

# 2. Rebuild
yarn android

# 3. Test
# Should connect without "Network request failed" error!
```

---

## 💡 **Why This Happens:**

**iOS Simulator:**
- Runs on your Mac directly
- Can access `localhost` directly

**Android Emulator:**
- Runs in a virtual machine
- `localhost` means the emulator itself, not your Mac
- `10.0.2.2` is special address that maps to your Mac's localhost

**Solution:**
- Use your computer's actual IP address
- Works for both iOS and Android
- Works for real devices too!

---

🎉 **Once you update the IP and rebuild, Android will work!**

