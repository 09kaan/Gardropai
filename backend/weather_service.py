import httpx
import os

class WeatherService:
    def __init__(self):
        self.api_key = os.getenv('OPENWEATHER_API_KEY', 'your_openweather_api_key_here')
        self.base_url = "https://api.openweathermap.org/data/2.5/weather"
        self.enabled = self.api_key and self.api_key != 'your_openweather_api_key_here'
        if not self.enabled:
            print("⚠️  OpenWeather API key not configured. Weather features will use mock data.")
    
    async def get_weather(self, city: str) -> dict:
        """Get weather data for a city"""
        if not self.enabled:
            # Return mock weather data when API key is not set
            return {
                "temperature": 20.0,
                "condition": "Clear",
                "humidity": 50,
                "wind_speed": 10.0,
                "city": city
            }
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    self.base_url,
                    params={
                        "q": city,
                        "appid": self.api_key,
                        "units": "metric"
                    },
                    timeout=10.0
                )
                
                if response.status_code == 200:
                    data = response.json()
                    return {
                        "temperature": data["main"]["temp"],
                        "condition": data["weather"][0]["main"],
                        "humidity": data["main"]["humidity"],
                        "wind_speed": data["wind"]["speed"],
                        "city": city
                    }
                else:
                    return self._get_mock_weather(city)
                    
        except Exception as e:
            print(f"Error fetching weather: {str(e)}")
            return self._get_mock_weather(city)
    
    def _get_mock_weather(self, city: str) -> dict:
        return {
            "temperature": 20.0,
            "condition": "Clear",
            "humidity": 50,
            "wind_speed": 10.0,
            "city": city
        }