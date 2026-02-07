from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
import fastapi
import os
import logging
from pathlib import Path
from typing import List
from datetime import datetime
import uuid

from models import (
    ClothingItem, ClothingItemResponse, ClothingMetadata,
    Outfit, OutfitResponse, GenerateOutfitRequest, WeatherData
)
from gemini_service import GeminiService
from openai_service import OpenAIService
from weather_service import WeatherService

# Configure logging FIRST
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Load environment variables
ROOT_DIR = Path(__file__).parent
env_path = ROOT_DIR / '.env'
if env_path.exists():
    load_dotenv(env_path)
    logger.info(f"✓ Loaded environment variables from {env_path}")
else:
    logger.warning(f"⚠ No .env file found at {env_path}")
    logger.warning("⚠ Using default/fallback values. API features may not work.")

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL')
db_name = os.environ.get('DB_NAME')

# Try to connect to MongoDB, fall back to in-memory storage if unavailable
USE_MEMORY_STORAGE = False
try:
    if mongo_url and db_name:
        client = AsyncIOMotorClient(mongo_url, serverSelectionTimeoutMS=5000)
        # Test connection
        import asyncio
        asyncio.get_event_loop().run_until_complete(client.admin.command('ping'))
        db = client[db_name]
        logger.info(f"✓ MongoDB connected: {db_name}")
    else:
        raise Exception("MongoDB URL not configured")
except Exception as e:
    logger.warning(f"⚠️  MongoDB not available: {str(e)}")
    logger.warning(f"⚠️  Using IN-MEMORY storage (data will be lost on restart)")
    USE_MEMORY_STORAGE = True
    # In-memory storage
    memory_storage = {
        "clothing_items": [],
        "outfits": []
    }

# Initialize services
gemini_service = GeminiService()
openai_service = OpenAIService()
weather_service = WeatherService()

# Create FastAPI app
app = FastAPI(title="DresserAI API")
api_router = APIRouter(prefix="/api")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check
@api_router.get("/")
async def root():
    storage_type = "In-Memory (temporary)" if USE_MEMORY_STORAGE else "MongoDB"
    return {
        "message": "DresserAI API is running", 
        "version": "1.0.0",
        "storage": storage_type
    }

# Storage helper functions
async def save_clothing_item(item_dict):
    if USE_MEMORY_STORAGE:
        memory_storage["clothing_items"].append(item_dict)
    else:
        await db.clothing_items.insert_one(item_dict)

async def get_clothing_items(user_id):
    if USE_MEMORY_STORAGE:
        return [item for item in memory_storage["clothing_items"] if item["user_id"] == user_id]
    else:
        return await db.clothing_items.find({"user_id": user_id}).sort("created_at", -1).to_list(1000)

async def delete_clothing_item_by_id(item_id):
    if USE_MEMORY_STORAGE:
        memory_storage["clothing_items"] = [item for item in memory_storage["clothing_items"] if item["id"] != item_id]
        return 1 if any(item["id"] == item_id for item in memory_storage["clothing_items"]) else 0
    else:
        result = await db.clothing_items.delete_one({"id": item_id})
        return result.deleted_count

async def save_outfit(outfit_dict):
    if USE_MEMORY_STORAGE:
        memory_storage["outfits"].append(outfit_dict)
    else:
        await db.outfits.insert_one(outfit_dict)

async def get_outfits(user_id):
    if USE_MEMORY_STORAGE:
        return [outfit for outfit in memory_storage["outfits"] if outfit["user_id"] == user_id]
    else:
        return await db.outfits.find({"user_id": user_id}).sort("created_at", -1).to_list(1000)

async def delete_outfit_by_id(outfit_id):
    if USE_MEMORY_STORAGE:
        original_len = len(memory_storage["outfits"])
        memory_storage["outfits"] = [outfit for outfit in memory_storage["outfits"] if outfit["id"] != outfit_id]
        return 1 if len(memory_storage["outfits"]) < original_len else 0
    else:
        result = await db.outfits.delete_one({"id": outfit_id})
        return result.deleted_count

# Upload clothing item
@api_router.post("/wardrobe/upload", response_model=ClothingItemResponse)
async def upload_clothing_item(item: ClothingItem):
    """Upload a new clothing item with AI analysis"""
    try:
        # Analyze image with Gemini
        metadata_dict = await gemini_service.analyze_clothing(item.image_base64)
        metadata = ClothingMetadata(**metadata_dict)
        
        # Create item with analyzed metadata
        item_id = str(uuid.uuid4())
        item_dict = {
            "id": item_id,
            "user_id": item.user_id,
            "image_base64": item.image_base64,
            "metadata": metadata.dict(),
            "created_at": datetime.utcnow()
        }
        
        # Save to storage
        await save_clothing_item(item_dict)
        
        logger.info(f"Uploaded clothing item: {item_id}")
        return ClothingItemResponse(**item_dict)
        
    except Exception as e:
        logger.error(f"Error uploading clothing item: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Get all wardrobe items
@api_router.get("/wardrobe", response_model=List[ClothingItemResponse])
async def get_wardrobe(user_id: str = "default_user"):
    """Get all clothing items for a user"""
    try:
        items = await get_clothing_items(user_id)
        return [ClothingItemResponse(**item) for item in items]
    except Exception as e:
        logger.error(f"Error fetching wardrobe: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Delete clothing item
@api_router.delete("/wardrobe/{item_id}")
async def delete_clothing_item(item_id: str):
    """Delete a clothing item"""
    try:
        deleted_count = await delete_clothing_item_by_id(item_id)
        if deleted_count == 0:
            raise HTTPException(status_code=404, detail="Item not found")
        return {"message": "Item deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting item: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Generate outfit
@api_router.post("/outfits/generate", response_model=OutfitResponse)
async def generate_outfit(request: GenerateOutfitRequest):
    """Generate an outfit recommendation"""
    try:
        # Get user's wardrobe
        wardrobe_items = await get_clothing_items(request.user_id)
        
        if not wardrobe_items:
            raise HTTPException(status_code=400, detail="No items in wardrobe")
        
        # Prepare weather data if provided
        weather_data = None
        if request.weather_temp is not None:
            weather_data = {
                "temperature": request.weather_temp,
                "condition": request.weather_condition or "Clear",
                "humidity": 50,
                "wind_speed": 0
            }
        
        # Generate outfit with OpenAI
        outfit_result = await openai_service.generate_outfit(
            wardrobe_items,
            weather_data,
            request.occasion
        )
        
        # Create outfit object
        outfit_id = str(uuid.uuid4())
        outfit_dict = {
            "id": outfit_id,
            "user_id": request.user_id,
            "items": outfit_result.get("outfit", []),
            "weather_fit": outfit_result.get("weatherFit", ""),
            "accessories": outfit_result.get("accessories", []),
            "style_notes": outfit_result.get("styleNotes", ""),
            "created_at": datetime.utcnow()
        }
        
        logger.info(f"Generated outfit: {outfit_id}")
        return OutfitResponse(**outfit_dict)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating outfit: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Save outfit
@api_router.post("/outfits/save", response_model=OutfitResponse)
async def save_outfit(outfit: Outfit):
    """Save an outfit to favorites"""
    try:
        outfit_id = str(uuid.uuid4())
        outfit_dict = {
            "id": outfit_id,
            "user_id": outfit.user_id,
            "items": [item.dict() for item in outfit.items],
            "weather_fit": outfit.weather_fit,
            "accessories": outfit.accessories,
            "style_notes": outfit.style_notes,
            "created_at": datetime.utcnow()
        }
        
        await save_outfit(outfit_dict)
        logger.info(f"Saved outfit: {outfit_id}")
        return OutfitResponse(**outfit_dict)
        
    except Exception as e:
        logger.error(f"Error saving outfit: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Get saved outfits
@api_router.get("/outfits", response_model=List[OutfitResponse])
async def get_saved_outfits(user_id: str = "default_user"):
    """Get all saved outfits for a user"""
    try:
        outfits = await get_outfits(user_id)
        return [OutfitResponse(**outfit) for outfit in outfits]
    except Exception as e:
        logger.error(f"Error fetching outfits: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Delete saved outfit
@api_router.delete("/outfits/{outfit_id}")
async def delete_outfit(outfit_id: str):
    """Delete a saved outfit"""
    try:
        deleted_count = await delete_outfit_by_id(outfit_id)
        if deleted_count == 0:
            raise HTTPException(status_code=404, detail="Outfit not found")
        return {"message": "Outfit deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting outfit: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Get weather
@api_router.get("/weather", response_model=WeatherData)
async def get_weather(city: str):
    """Get weather data for a city"""
    try:
        weather_data = await weather_service.get_weather(city)
        return WeatherData(**weather_data)
    except Exception as e:
        logger.error(f"Error fetching weather: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Include router
app.include_router(api_router)

@app.on_event("shutdown")
async def shutdown_db_client():
    if not USE_MEMORY_STORAGE:
        client.close()
    logger.info("Server shutdown complete")

@app.on_event("startup")
async def startup_event():
    logger.info("=" * 60)
    logger.info("🚀 DresserAI Backend Starting...")
    logger.info("=" * 60)
    logger.info(f"✓ FastAPI Version: {fastapi.__version__}")
    logger.info(f"✓ Server Port: 8001")
    storage_type = "In-Memory (temporary)" if USE_MEMORY_STORAGE else f"MongoDB ({db_name})"
    logger.info(f"✓ Storage: {storage_type}")
    logger.info(f"✓ Gemini Service: {'Enabled' if gemini_service.enabled else 'Disabled (using mock data)'}")
    logger.info(f"✓ OpenAI Service: {'Enabled' if openai_service.enabled else 'Disabled (using mock data)'}")
    logger.info(f"✓ Weather Service: {'Enabled' if weather_service.enabled else 'Disabled (using mock data)'}")
    logger.info("=" * 60)
    logger.info("📱 For Expo Go on physical device, use: http://<YOUR_LOCAL_IP>:8001")
    logger.info("   Find your IP: ipconfig (Windows) or ifconfig (Mac/Linux)")
    logger.info("=" * 60)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="192.168.31.69", port=8001)