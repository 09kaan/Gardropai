from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class ClothingMetadata(BaseModel):
    item_type: str  # shirt, pants, shoes, jacket, etc.
    color: str
    material: Optional[str] = None
    pattern: Optional[str] = None
    season: Optional[str] = None  # summer, winter, spring, fall, all
    style: Optional[str] = None  # casual, formal, streetwear, sporty

class ClothingItem(BaseModel):
    id: Optional[str] = None
    user_id: str = "default_user"  # For MVP without auth
    image_base64: str
    metadata: ClothingMetadata
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ClothingItemResponse(BaseModel):
    id: str
    user_id: str
    image_base64: str
    metadata: ClothingMetadata
    created_at: datetime

class OutfitItem(BaseModel):
    itemId: str
    reason: str

class Outfit(BaseModel):
    id: Optional[str] = None
    user_id: str = "default_user"
    items: List[OutfitItem]
    weather_fit: Optional[str] = None
    accessories: Optional[List[str]] = None
    style_notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class OutfitResponse(BaseModel):
    id: str
    user_id: str
    items: List[OutfitItem]
    weather_fit: Optional[str] = None
    accessories: Optional[List[str]] = None
    style_notes: Optional[str] = None
    created_at: datetime

class GenerateOutfitRequest(BaseModel):
    user_id: str = "default_user"
    weather_temp: Optional[float] = None
    weather_condition: Optional[str] = None
    occasion: Optional[str] = "casual"

class WeatherData(BaseModel):
    temperature: float
    condition: str
    humidity: int
    wind_speed: float
    city: str