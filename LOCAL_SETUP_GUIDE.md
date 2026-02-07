# DresserAI - Local Setup Guide

## Download the App

**Download Link:** Download the zip file from `/tmp/dresserai_app.zip`

## System Requirements

### Required Software:
1. **Node.js** (v18 or higher) - https://nodejs.org/
2. **Python** (v3.9 or higher) - https://www.python.org/
3. **MongoDB** (v5.0 or higher) - https://www.mongodb.com/try/download/community
4. **Yarn** (v1.22 or higher) - `npm install -g yarn`

### For Mobile Testing:
- **Expo Go** app on your phone (iOS/Android)
- OR **Android Studio** for Android emulator
- OR **Xcode** for iOS simulator (Mac only)

---

## Step-by-Step Setup

### 1. Extract the Zip File
```bash
unzip dresserai_app.zip
cd app
```

### 2. Start MongoDB

**On macOS (using Homebrew):**
```bash
brew services start mongodb-community
```

**On Windows:**
- MongoDB should start automatically after installation
- Or run: `net start MongoDB`

**On Linux:**
```bash
sudo systemctl start mongod
```

**Verify MongoDB is running:**
```bash
mongosh
# Should connect successfully
```

---

### 3. Setup Backend (FastAPI)

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Add your API keys to .env
# Edit backend/.env file:
nano .env  # or use any text editor
```

**Edit `.env` file:**
```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="dresserai_db"

# Add your actual API keys (optional - works with mock data without them)
GEMINI_API_KEY="your_gemini_key_here"
OPENAI_API_KEY="your_openai_key_here"
OPENWEATHER_API_KEY="your_openweather_key_here"
```

**Start the backend:**
```bash
python server.py
```

✅ Backend should now be running on `http://localhost:8001`

---

### 4. Setup Frontend (Expo)

**Open a NEW terminal window:**

```bash
cd frontend

# Install dependencies
yarn install

# Start Expo
yarn start
```

✅ Frontend should now be running on `http://localhost:3000`

---

### 5. Test the App

After both services are running:

#### Option A: Test on Your Phone (Recommended)

1. Install **Expo Go** app on your phone:
   - iOS: https://apps.apple.com/app/expo-go/id982107779
   - Android: https://play.google.com/store/apps/details?id=host.exp.exponent

2. Scan the QR code shown in the terminal
   - iOS: Use Camera app
   - Android: Use Expo Go app

3. App should open on your phone!

#### Option B: Test in Browser

1. Press `w` in the terminal where Expo is running
2. Browser should open with the app

#### Option C: Test on Emulator

**For Android:**
1. Install Android Studio
2. Create an Android Virtual Device (AVD)
3. Press `a` in the Expo terminal

**For iOS (Mac only):**
1. Install Xcode
2. Install Xcode Command Line Tools
3. Press `i` in the Expo terminal

---

## Troubleshooting

### Backend Issues

**"MongoDB connection failed":**
```bash
# Check if MongoDB is running
mongosh

# If not, start it:
# macOS:
brew services start mongodb-community
# Linux:
sudo systemctl start mongod
# Windows:
net start MongoDB
```

**"Port 8001 already in use":**
```bash
# Find and kill the process
# macOS/Linux:
lsof -ti:8001 | xargs kill -9
# Windows:
netstat -ano | findstr :8001
taskkill /PID <PID> /F
```

### Frontend Issues

**"Port 3000 already in use":**
```bash
# Kill the process and restart
# macOS/Linux:
lsof -ti:3000 | xargs kill -9
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**"Metro bundler errors":**
```bash
cd frontend
# Clear cache
yarn start --clear

# Or reset cache completely
rm -rf node_modules
rm -rf .expo
rm -rf .metro-cache
yarn install
yarn start
```

**"Cannot connect to backend from phone":**
1. Make sure phone and computer are on same WiFi network
2. Check firewall settings allow port 8001
3. Try updating `.env` in frontend with your computer's IP:
   ```env
   EXPO_PUBLIC_BACKEND_URL=http://YOUR_IP:8001
   ```

### Expo Go Issues

**"Unable to resolve...":**
- Clear Expo cache: `yarn start --clear`
- Restart Expo Go app
- Shake phone and select "Reload"

---

## API Keys (Optional)

The app works with **mock data** by default. To enable real AI features:

### 1. Get API Keys:

**Gemini (FREE):**
- Visit: https://makersuite.google.com/app/apikey
- Sign in with Google
- Create API key

**OpenAI (PAID):**
- Visit: https://platform.openai.com/api-keys
- Create account
- Add billing
- Create new secret key

**OpenWeather (FREE):**
- Visit: https://openweathermap.org/api
- Sign up
- Get API key from dashboard

### 2. Add Keys to Backend:

Edit `backend/.env`:
```env
GEMINI_API_KEY="your_actual_gemini_key"
OPENAI_API_KEY="your_actual_openai_key"
OPENWEATHER_API_KEY="your_actual_weather_key"
```

### 3. Restart Backend:

```bash
# Stop backend (Ctrl+C)
# Start again:
python server.py
```

---

## Project Structure

```
app/
├── backend/              # FastAPI Python backend
│   ├── server.py        # Main API server
│   ├── models.py        # Data models
│   ├── gemini_service.py
│   ├── openai_service.py
│   ├── weather_service.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/            # Expo React Native app
│   ├── app/            # Screens (file-based routing)
│   ├── components/     # Reusable UI components
│   ├── services/       # API services
│   ├── constants/      # Colors, spacing, etc.
│   ├── package.json
│   └── .env
│
└── README.md
```

---

## Development Tips

### Hot Reload
- **Frontend:** Changes auto-reload in Expo
- **Backend:** Uvicorn auto-reloads on file changes

### Debugging
- **Frontend:** Use React DevTools or console.log
- **Backend:** Check terminal for logs
- **Database:** Use MongoDB Compass or `mongosh`

### Common Commands

```bash
# Backend
cd backend
source venv/bin/activate  # Activate virtualenv
python server.py          # Start server
deactivate               # Exit virtualenv

# Frontend  
cd frontend
yarn start               # Start Expo
yarn start --clear       # Clear cache
yarn android            # Run on Android
yarn ios                # Run on iOS
yarn web                # Run in browser
```

---

## Features Available Locally

✅ Upload clothing items from camera/gallery
✅ AI clothing analysis (with API keys) or mock data
✅ Browse wardrobe in grid layout
✅ Generate outfit combinations
✅ Weather-based recommendations (with API key)
✅ Save favorite outfits
✅ Delete items and outfits
✅ Pull-to-refresh
✅ Cross-platform (iOS, Android, Web)

---

## Next Steps

1. **Add Authentication:** Implement user accounts
2. **Cloud Database:** Move from local MongoDB to Atlas
3. **Image Optimization:** Use cloud storage for images
4. **Social Features:** Share outfits with friends
5. **Calendar:** Plan outfits for future days

---

## Support & Resources

- **Expo Docs:** https://docs.expo.dev/
- **FastAPI Docs:** https://fastapi.tiangolo.com/
- **MongoDB Docs:** https://www.mongodb.com/docs/
- **React Native Docs:** https://reactnative.dev/

---

## License

MIT License - Free to use and modify

---

**Built with ❤️ using Expo, FastAPI, and AI**

Enjoy building with DresserAI! 🚀
