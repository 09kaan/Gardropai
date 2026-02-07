# DresserAI - AI-Powered Fashion Assistant

![DresserAI](https://img.shields.io/badge/DresserAI-Fashion%20AI-orange)
![Status](https://img.shields.io/badge/Status-MVP%20Ready-green)

**DresserAI** is a mobile app that helps you organize your wardrobe and get AI-powered outfit recommendations based on your clothing items, weather conditions, and occasion.

## Features

### 📸 Smart Wardrobe
- Upload clothing items using your camera or gallery
- AI-powered image analysis using **Gemini Vision**
- Automatic detection of:
  - Item type (shirt, pants, dress, etc.)
  - Color
  - Material
  - Pattern
  - Season suitability
  - Style category

### ✨ AI Outfit Generation
- Generate stylish outfit combinations using **OpenAI GPT**
- Select occasion (casual, formal, sporty, date, work, party)
- Weather-based recommendations using **OpenWeather API**
- Get accessories suggestions
- Style notes for each outfit

### 💾 Saved Outfits
- Save your favorite outfit combinations
- Browse outfit history
- Delete unwanted outfits

### 🌦️ Weather Integration
- Get current weather for any city
- AI adjusts outfit recommendations based on temperature and conditions

## Tech Stack

### Frontend (Mobile)
- **Expo** - React Native framework
- **TypeScript** - Type safety
- **Expo Router** - File-based routing
- **Expo Image Picker** - Camera & gallery access
- **Axios** - API requests
- **React Native** - Native components

### Backend (API)
- **FastAPI** - Python web framework
- **Motor** - Async MongoDB driver
- **Google Generative AI** - Gemini Vision for image analysis
- **OpenAI** - GPT for outfit generation
- **httpx** - Async HTTP requests
- **Pillow** - Image processing

### Database
- **MongoDB** - Document storage for wardrobe items and outfits

## Project Structure

```
DresserAI/
├── frontend/                   # Expo mobile app
│   ├── app/
│   │   ├── index.tsx          # Splash screen
│   │   └── (tabs)/
│   │       ├── _layout.tsx    # Tab navigation
│   │       ├── wardrobe.tsx   # Wardrobe screen
│   │       ├── generate.tsx   # Outfit generator
│   │       └── outfits.tsx    # Saved outfits
│   ├── components/
│   │   ├── ClothingCard.tsx   # Clothing item card
│   │   └── OutfitCard.tsx     # Outfit card
│   ├── services/
│   │   └── api.ts             # API service
│   ├── constants/
│   │   └── colors.ts          # Design system
│   └── package.json
│
└── backend/                    # FastAPI server
    ├── server.py              # Main API routes
    ├── models.py              # Data models
    ├── gemini_service.py      # Gemini Vision integration
    ├── openai_service.py      # OpenAI GPT integration
    ├── weather_service.py     # OpenWeather integration
    ├── .env                   # Environment variables
    └── requirements.txt
```

## Setup Instructions

### 1. Backend Setup

1. **Install Python dependencies:**
```bash
cd backend
pip install -r requirements.txt
```

2. **Configure API keys:**
Edit `backend/.env` and replace placeholder keys:
```env
# MongoDB (already configured)
MONGO_URL="mongodb://localhost:27017"
DB_NAME="dresserai_db"

# API Keys - Add your keys here
GEMINI_API_KEY="your_gemini_api_key_here"
OPENAI_API_KEY="your_openai_api_key_here"
OPENWEATHER_API_KEY="your_openweather_api_key_here"
```

**How to get API keys:**
- **Gemini API Key:** https://makersuite.google.com/app/apikey (Free)
- **OpenAI API Key:** https://platform.openai.com/api-keys (Paid)
- **OpenWeather API Key:** https://openweathermap.org/api (Free tier available)

3. **Start the backend:**
```bash
cd backend
python server.py
```

Backend runs on: `http://0.0.0.0:8001`

### 2. Frontend Setup

1. **Install dependencies:**
```bash
cd frontend
yarn install
```

2. **Start Expo:**
```bash
yarn start
```

3. **Test the app:**
- **Web:** Press `w` to open in browser
- **iOS:** Use Expo Go app and scan QR code
- **Android:** Use Expo Go app and scan QR code

## API Endpoints

### Wardrobe
- `POST /api/wardrobe/upload` - Upload clothing item with AI analysis
- `GET /api/wardrobe?user_id={id}` - Get all wardrobe items
- `DELETE /api/wardrobe/{item_id}` - Delete clothing item

### Outfits
- `POST /api/outfits/generate` - Generate AI outfit
- `POST /api/outfits/save` - Save outfit to favorites
- `GET /api/outfits?user_id={id}` - Get saved outfits
- `DELETE /api/outfits/{outfit_id}` - Delete saved outfit

### Weather
- `GET /api/weather?city={city_name}` - Get weather data

## How It Works

### 1. Upload Flow
```
User takes photo → Image converted to base64 → 
Sent to backend → Gemini Vision analyzes → 
Metadata extracted → Stored in MongoDB → 
Displayed in wardrobe
```

### 2. Outfit Generation Flow
```
User selects occasion + weather → 
Backend fetches all wardrobe items → 
OpenAI GPT analyzes items + context → 
Generates outfit combinations → 
Returns with styling notes
```

## Mock Data Mode

The app works **without API keys** for testing:

- **Gemini Vision**: Returns mock metadata (blue cotton shirt, casual style)
- **OpenAI GPT**: Returns basic outfit suggestions
- **OpenWeather**: Returns mock weather (20°C, Clear)

This allows you to test the full app flow before adding API keys.

## Design System

### Colors
- **Primary:** `#2D3142` (Dark blue-gray)
- **Accent:** `#EF8354` (Warm orange)
- **Background:** `#FFFFFF` (White)
- **Secondary BG:** `#F8F9FA` (Light gray)

### UI Philosophy
- Minimalist & modern design
- AirBnB-inspired clean aesthetics
- Touch-friendly components (44px+ touch targets)
- Smooth animations and transitions
- Clear visual hierarchy

## Known Limitations (MVP)

- No user authentication (single "default_user")
- Images stored as base64 (not optimized for large wardrobes)
- Basic error handling
- No offline mode
- Limited outfit customization

## Future Enhancements

- [ ] User authentication
- [ ] Social sharing
- [ ] Outfit calendar/planner
- [ ] Style preferences learning
- [ ] Image optimization
- [ ] Offline mode
- [ ] Multiple wardrobe collections
- [ ] Virtual try-on
- [ ] Shopping recommendations

## Testing

### Test Backend
```bash
# Health check
curl http://localhost:8001/api/

# Get wardrobe
curl http://localhost:8001/api/wardrobe?user_id=default_user

# Get weather
curl "http://localhost:8001/api/weather?city=London"
```

### Test Frontend
1. Open app in Expo Go
2. Upload a clothing item
3. Check if it appears in wardrobe
4. Go to Generate tab
5. Generate an outfit
6. Save it and check Saved tab

## Troubleshooting

### Backend not starting
```bash
# Check if port 8001 is available
lsof -i :8001

# Check backend logs
tail -f /var/log/supervisor/backend.err.log
```

### Frontend not loading
```bash
# Clear Metro cache
cd frontend
yarn start --clear

# Restart Expo
sudo supervisorctl restart expo
```

### MongoDB connection issues
```bash
# Check MongoDB status
sudo supervisorctl status mongodb

# Restart MongoDB
sudo supervisorctl restart mongodb
```

## Contributing

This is an MVP project. Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## License

MIT License - Free to use and modify

---

## Quick Start Commands

```bash
# Start backend
cd backend && python server.py

# Start frontend
cd frontend && yarn start

# Restart services
sudo supervisorctl restart backend
sudo supervisorctl restart expo

# Check logs
tail -f /var/log/supervisor/backend.err.log
tail -f /var/log/supervisor/expo.out.log
```

## API Keys Setup Guide

1. **Get Gemini API Key:**
   - Visit: https://makersuite.google.com/app/apikey
   - Sign in with Google
   - Click "Create API Key"
   - Copy the key

2. **Get OpenAI API Key:**
   - Visit: https://platform.openai.com/api-keys
   - Sign up/Login
   - Click "Create new secret key"
   - Copy the key (you won't see it again!)

3. **Get OpenWeather API Key:**
   - Visit: https://home.openweathermap.org/users/sign_up
   - Sign up for free account
   - Go to API Keys section
   - Copy the default key or create a new one

4. **Add keys to backend/.env:**
```env
GEMINI_API_KEY="paste_your_key_here"
OPENAI_API_KEY="paste_your_key_here"
OPENWEATHER_API_KEY="paste_your_key_here"
```

5. **Restart backend:**
```bash
sudo supervisorctl restart backend
```

---

Built with ❤️ using Expo, FastAPI, and AI
