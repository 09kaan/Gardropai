import google.generativeai as genai
import os
import base64
from PIL import Image
import io
import json

class GeminiService:
    def __init__(self):
        api_key = os.getenv('GEMINI_API_KEY', 'your_gemini_api_key_here')
        if api_key and api_key != 'your_gemini_api_key_here':
            genai.configure(api_key=api_key)
            self.model = genai.GenerativeModel('gemini-1.5-pro')
            self.enabled = True
        else:
            self.enabled = False
            print("⚠️  Gemini API key not configured. Vision analysis will use mock data.")
    
    async def analyze_clothing(self, image_base64: str) -> dict:
        """Analyze clothing item from base64 image using Gemini Vision"""
        if not self.enabled:
            # Return mock data when API key is not set
            return {
                "item_type": "shirt",
                "color": "blue",
                "material": "cotton",
                "pattern": "solid",
                "season": "all",
                "style": "casual"
            }
        
        try:
            # Decode base64 image - handle data URI format
            if ',' in image_base64:
                # Format: data:image/jpeg;base64,<actual_base64>
                image_data = base64.b64decode(image_base64.split(',')[1])
            else:
                # Format: <actual_base64>
                image_data = base64.b64decode(image_base64)
            
            image = Image.open(io.BytesIO(image_data))
            
            prompt = """
            Analyze this clothing item and provide detailed metadata in JSON format.
            
            Please identify:
            - item_type: (shirt, pants, dress, jacket, shoes, skirt, shorts, sweater, hoodie, etc.)
            - color: (primary color)
            - material: (cotton, denim, leather, wool, polyester, etc.)
            - pattern: (solid, striped, plaid, floral, polka dot, etc.)
            - season: (summer, winter, spring, fall, or all)
            - style: (casual, formal, streetwear, sporty, elegant, etc.)
            
            Return ONLY a JSON object with these exact keys, no additional text.
            """
            
            # Generate content with image and prompt
            response = self.model.generate_content([prompt, image])
            
            # Parse the response
            result_text = response.text.strip()
            
            # Remove markdown code blocks if present
            if result_text.startswith('```'):
                result_text = result_text.split('```')[1]
                if result_text.startswith('json'):
                    result_text = result_text[4:]
                result_text = result_text.strip()
            
            metadata = json.loads(result_text)
            
            # Validate required fields
            required_fields = ['item_type', 'color']
            for field in required_fields:
                if field not in metadata:
                    raise ValueError(f"Missing required field: {field}")
            
            return metadata
            
        except Exception as e:
            print(f"Error in Gemini analysis: {str(e)}")
            import traceback
            traceback.print_exc()
            # Return default metadata on error
            return {
                "item_type": "clothing",
                "color": "unknown",
                "material": "unknown",
                "pattern": "solid",
                "season": "all",
                "style": "casual"
            }