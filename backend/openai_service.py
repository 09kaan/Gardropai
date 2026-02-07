import openai
import os
import json
from typing import List, Dict

class OpenAIService:
    def __init__(self):
        api_key = os.getenv('OPENAI_API_KEY', 'your_openai_api_key_here')
        if api_key and api_key != 'your_openai_api_key_here':
            openai.api_key = api_key
            self.client = openai.OpenAI(api_key=api_key)
            self.enabled = True
        else:
            self.enabled = False
            print("⚠️  OpenAI API key not configured. Outfit generation will use mock data.")
    
    async def generate_outfit(self, wardrobe_items: List[Dict], weather: Dict = None, occasion: str = "casual") -> Dict:
        """Generate outfit recommendations using GPT"""
        if not self.enabled or not wardrobe_items:
            # Return mock outfit when API key is not set or wardrobe is empty
            if wardrobe_items and len(wardrobe_items) > 0:
                return {
                    "outfit": [
                        {"itemId": wardrobe_items[0].get('id', ''), "reason": "Nice color choice"}
                    ],
                    "weatherFit": "Good for the weather",
                    "accessories": ["watch", "belt"],
                    "styleNotes": "Clean and simple look"
                }
            return {
                "outfit": [],
                "weatherFit": "No items in wardrobe",
                "accessories": [],
                "styleNotes": "Please add items to your wardrobe first"
            }
        
        try:
            # Prepare wardrobe description
            wardrobe_desc = "\n".join([
                f"ID: {item.get('id', 'unknown')} - {item.get('metadata', {}).get('item_type', 'item')}: "
                f"{item.get('metadata', {}).get('color', 'unknown')} {item.get('metadata', {}).get('material', '')} "
                f"({item.get('metadata', {}).get('style', 'casual')} style, {item.get('metadata', {}).get('season', 'all')} season)"
                for item in wardrobe_items
            ])
            
            weather_desc = ""
            if weather:
                weather_desc = f"\nWeather: {weather.get('condition', 'unknown')} at {weather.get('temperature', 20)}°C, "
                weather_desc += f"humidity {weather.get('humidity', 50)}%, wind {weather.get('wind_speed', 0)} km/h"
            
            prompt = f"""
            You are a professional fashion stylist. Based on the following wardrobe items, create a stylish outfit.
            
            Wardrobe:
            {wardrobe_desc}
            {weather_desc}
            
            Occasion: {occasion}
            
            Please create an outfit by selecting items that work well together. Consider:
            - Color coordination
            - Style compatibility
            - Weather appropriateness
            - Occasion suitability
            
            Return a JSON object with this exact structure:
            {{
                "outfit": [
                    {{"itemId": "<item_id>", "reason": "<why this item>"}}
                ],
                "weatherFit": "<weather suitability>",
                "accessories": ["<accessory1>", "<accessory2>"],
                "styleNotes": "<overall style description>"
            }}
            
            Return ONLY the JSON object, no additional text.
            """
            
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": "You are a professional fashion stylist. Return only valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=500
            )
            
            result_text = response.choices[0].message.content.strip()
            
            # Remove markdown code blocks if present
            if result_text.startswith('```'):
                result_text = result_text.split('```')[1]
                if result_text.startswith('json'):
                    result_text = result_text[4:]
                result_text = result_text.strip()
            
            outfit_data = json.loads(result_text)
            return outfit_data
            
        except Exception as e:
            print(f"Error in OpenAI outfit generation: {str(e)}")
            # Return default outfit on error
            if wardrobe_items and len(wardrobe_items) > 0:
                return {
                    "outfit": [
                        {"itemId": wardrobe_items[0].get('id', ''), "reason": "Selected item"}
                    ],
                    "weatherFit": "Suitable for the weather",
                    "accessories": ["watch"],
                    "styleNotes": "Simple and clean outfit"
                }
            return {
                "outfit": [],
                "weatherFit": "No outfit generated",
                "accessories": [],
                "styleNotes": "Error generating outfit"
            }