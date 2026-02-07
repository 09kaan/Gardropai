# 🚀 Quick Start Guide - DresserAI

## Prerequisites

1. **MongoDB** - Running on `localhost:27017`
2. **Python 3.9+** - For backend
3. **Node.js 18+** - For frontend
4. **Expo Go App** - On your phone (for testing)

---

## Step 1: Start MongoDB

### Windows
```powershell
# Start MongoDB service
net start MongoDB

# Verify it's running
mongosh
# Should connect successfully, then type: exit
```

### Mac
```bash
brew services start mongodb-community
mongosh  # Verify connection
```

### Linux
```bash
sudo systemctl start mongod
mongosh  # Verify connection
```

---

## Step 2: Backend Setup

```powershell
# Navigate to backend folder
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\activate  # Windows PowerShell
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# The .env file is already created with defaults
# Optional: Add your API keys to backend\.env for real AI features
# See backend\.env.example for required format

# Start backend
python server.py
```

**Expected Output:**
```
============================================================
🚀 DresserAI Backend Starting...
============================================================
✓ FastAPI Version: 0.110.1
✓ Server Port: 8001
✓ Database: dresserai_db
✓ Gemini Service: Disabled (using mock data)
✓ OpenAI Service: Disabled (using mock data)
✓ Weather Service: Disabled (using mock data)
============================================================
📱 For Expo Go on physical device, use: http://<YOUR_LOCAL_IP>:8001
============================================================
INFO:     Uvicorn running on http://0.0.0.0:8001 (Press CTRL+C to quit)
```

**Keep this terminal open!**

---

## Step 3: Find Your Local IP Address (CRITICAL for Expo Go)

### Windows
```powershell
ipconfig
```
Look for **"IPv4 Address"** under your WiFi adapter (e.g., `192.168.1.100`)

### Mac/Linux
```bash
ifconfig
# or
ip addr show
```
Look for `inet` address on your WiFi interface (e.g., `192.168.1.100`)

**Write down this IP address!**

---

## Step 4: Configure Frontend

### Create frontend/.env file

```powershell
# Navigate to frontend folder (NEW TERMINAL)
cd frontend

# Create .env file with your IP address
# Replace 192.168.1.100 with YOUR actual IP from Step 3
"EXPO_PUBLIC_BACKEND_URL=http://192.168.1.100:8001" | Out-File -FilePath .env -Encoding utf8
```

**⚠️ IMPORTANT:** 
- **DO NOT use `localhost`** if testing on a phone
- **DO NOT use `127.0.0.1`** if testing on a phone
- **USE your actual local IP** (e.g., `192.168.1.100`)

Example `.env` file:
```
EXPO_PUBLIC_BACKEND_URL=http://192.168.1.100:8001
```

---

## Step 5: Start Frontend

```powershell
# In frontend folder
yarn install

# Start Expo
yarn start
```

**Expected Output:**
```
› Metro waiting on exp://192.168.1.100:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

› Press a │ open Android
› Press i │ open iOS simulator
› Press w │ open web

› Press r │ reload app
› Press m │ toggle menu
› Press ? │ show all commands
```

---

## Step 6: Test on Your Phone

### Install Expo Go
- **iOS:** https://apps.apple.com/app/expo-go/id982107779
- **Android:** https://play.google.com/store/apps/details?id=host.exp.exponent

### Connect to App
1. **Make sure your phone and computer are on the SAME WiFi network**
2. Open Expo Go app
3. Scan the QR code from the terminal
4. App should load on your phone

### Verify Connection
1. Check frontend terminal - should show: `API Base URL: http://192.168.1.100:8001`
2. Open app on phone
3. Go to "My Closet" tab
4. Try to add an item
5. Backend terminal should show: `INFO: ... GET /api/wardrobe`

---

## Step 7: Test Core Features

### Test 1: Upload Clothing Item
1. Go to **"My Closet"** tab
2. Tap the **+** button
3. Select a photo of clothing
4. Wait for upload (shows "analyzing...")
5. Item should appear in grid

**Expected Backend Log:**
```
API Request: POST /api/wardrobe/upload
INFO: Uploaded clothing item: <uuid>
```

### Test 2: Generate Outfit
1. Upload at least 2-3 clothing items first
2. Go to **"AI Stylist"** tab
3. Select an occasion (e.g., "Casual")
4. Optionally enter a city for weather
5. Tap **"Curate Outfit"**
6. Should see outfit with your items

**Expected Backend Log:**
```
API Request: POST /api/outfits/generate
INFO: Generated outfit: <uuid>
```

### Test 3: Save Outfit
1. After generating an outfit
2. Tap **"Save to Lookbook"**
3. Go to **"Lookbook"** tab
4. Saved outfit should appear

---

## Troubleshooting

### ❌ "Network Error" on Phone

**Problem:** Frontend can't connect to backend

**Solutions:**
1. Check both devices are on **same WiFi**
2. Verify `.env` has correct IP address (not localhost!)
3. Check backend is running (terminal should be open)
4. Check firewall isn't blocking port 8001

**Debug:**
```powershell
# In frontend terminal, you should see:
API Base URL: http://192.168.1.100:8001

# Try accessing backend from browser on your phone:
# Open: http://192.168.1.100:8001/api/
# Should show: {"message":"DresserAI API is running","version":"1.0.0"}
```

### ❌ "MongoDB connection failed"

**Problem:** Backend can't connect to database

**Solutions:**
```powershell
# Check if MongoDB is running
mongosh

# If not running:
# Windows:
net start MongoDB

# Mac:
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

### ❌ "Upload Failed" when adding items

**Problem:** Image too large or network timeout

**Solutions:**
1. Use smaller images (< 2MB recommended)
2. Check network connection
3. Increase timeout in `frontend/services/api.ts` (currently 60s)

### ❌ Outfit generation shows blank cards

**Problem:** Was the item_id/itemId mismatch - **NOW FIXED**

**Verification:**
```powershell
# Check OutfitCard.tsx console for warnings
# Should see: "Item <id> not found in wardrobe"
```

### ❌ "MONGO_URL not set" error

**Problem:** .env file not loaded

**Solutions:**
```powershell
# Make sure .env exists in backend folder
cd backend
ls .env

# If missing, create it:
@"
MONGO_URL=mongodb://localhost:27017
DB_NAME=dresserai_db
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
OPENWEATHER_API_KEY=your_openweather_api_key_here
"@ | Out-File -FilePath .env -Encoding utf8
```

---

## Adding Real AI Features (Optional)

The app works with **mock data** by default. To enable real AI:

### 1. Get API Keys

**Gemini (Image Analysis):**
- Go to: https://makersuite.google.com/app/apikey
- Create API key
- Free tier: 60 requests/minute

**OpenAI (Outfit Generation):**
- Go to: https://platform.openai.com/api-keys
- Create API key
- Note: Requires payment method, but very cheap (~$0.01 per outfit)

**OpenWeather (Weather Data):**
- Go to: https://openweathermap.org/api
- Sign up for free tier
- Get API key

### 2. Update backend/.env

```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=dresserai_db

# Replace with your actual keys
GEMINI_API_KEY=AIzaSyC...your_actual_key
OPENAI_API_KEY=sk-proj-...your_actual_key
OPENWEATHER_API_KEY=abc123...your_actual_key
```

### 3. Restart Backend

```powershell
# Stop backend (Ctrl+C)
# Start again
python server.py
```

**Expected Output:**
```
✓ Gemini Service: Enabled
✓ OpenAI Service: Enabled
✓ Weather Service: Enabled
```

---

## Required .env Variables

### Backend (.env)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `MONGO_URL` | ✅ Yes | `mongodb://localhost:27017` | MongoDB connection string |
| `DB_NAME` | ✅ Yes | `dresserai_db` | Database name |
| `GEMINI_API_KEY` | ⚪ Optional | Mock data | Google Gemini API key |
| `OPENAI_API_KEY` | ⚪ Optional | Mock data | OpenAI API key |
| `OPENWEATHER_API_KEY` | ⚪ Optional | Mock data | OpenWeather API key |

### Frontend (.env)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `EXPO_PUBLIC_BACKEND_URL` | ✅ Yes* | `http://localhost:8001` | Backend API URL |

*Required if using Expo Go on physical device (must be local IP, not localhost)

---

## Port Reference

| Service | Port | URL |
|---------|------|-----|
| Backend API | 8001 | `http://localhost:8001` or `http://<YOUR_IP>:8001` |
| MongoDB | 27017 | `mongodb://localhost:27017` |
| Expo Metro | 8081 | Auto-assigned by Expo |
| Expo Dev Tools | 19002 | Auto-assigned by Expo |

---

## Development Commands

### Backend
```powershell
# Start server
python server.py

# Run with auto-reload (for development)
uvicorn server:app --reload --host 0.0.0.0 --port 8001

# Check MongoDB
mongosh dresserai_db
db.clothing_items.find()
db.outfits.find()
```

### Frontend
```powershell
# Start Expo
yarn start

# Clear cache
yarn start --clear

# Reset project (caution: removes data)
yarn reset-project

# Run linter
yarn lint
```

---

## Success Checklist

- [ ] MongoDB is running (`mongosh` connects)
- [ ] Backend starts without errors
- [ ] Backend shows service status on startup
- [ ] Frontend `.env` has correct IP address (not localhost)
- [ ] Frontend shows `API Base URL: http://192.168.x.x:8001` on startup
- [ ] Phone and computer on same WiFi
- [ ] Expo Go app installed on phone
- [ ] QR code scans and app loads
- [ ] Can upload clothing items
- [ ] Can generate outfits
- [ ] Can save outfits to lookbook
- [ ] No console errors about missing items

---

## Next Steps

1. **Test thoroughly** - Upload multiple items, generate outfits
2. **Add API keys** - Enable real AI features (optional)
3. **Customize** - Modify colors, add features
4. **Deploy** - Consider MongoDB Atlas + Render/Railway for production

---

## Need Help?

Check these logs for errors:

1. **Backend terminal** - Shows API requests and errors
2. **Frontend terminal** - Shows Metro bundler and API URL
3. **Expo Go app** - Shake phone → Show dev menu → Open Console
4. **Backend console logs** - `console.log()` statements in services
5. **Browser console** - If testing on web (press `w`)

**Common issues resolved:**
- ✅ item_id → itemId mismatch (fixed in models)
- ✅ localhost on Expo Go (use local IP)
- ✅ Missing .env files (created)
- ✅ Silent errors (added logging)
