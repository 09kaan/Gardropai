#!/usr/bin/env python3
"""
DresserAI Backend API Test Suite
Tests all backend endpoints comprehensively
"""

import requests
import json
import base64
import time
from typing import Dict, Any

# Configuration
BACKEND_URL = "https://outfit-genie-9.preview.emergentagent.com/api"
TEST_USER_ID = "test_user_123"

# Simple test image (1x1 pixel PNG in base64)
TEST_IMAGE_BASE64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="

class DresserAITester:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        })
        self.uploaded_items = []
        self.saved_outfits = []
        
    def log(self, message: str, level: str = "INFO"):
        """Log test messages"""
        print(f"[{level}] {message}")
        
    def test_health_check(self) -> bool:
        """Test API health check endpoint"""
        self.log("Testing health check endpoint...")
        try:
            response = self.session.get(f"{BACKEND_URL}/")
            if response.status_code == 200:
                data = response.json()
                self.log(f"✅ Health check passed: {data}")
                return True
            else:
                self.log(f"❌ Health check failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Health check error: {str(e)}", "ERROR")
            return False
    
    def test_empty_wardrobe(self) -> bool:
        """Test getting empty wardrobe initially"""
        self.log("Testing empty wardrobe retrieval...")
        try:
            response = self.session.get(f"{BACKEND_URL}/wardrobe", params={"user_id": TEST_USER_ID})
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list) and len(data) == 0:
                    self.log("✅ Empty wardrobe test passed")
                    return True
                else:
                    self.log(f"❌ Expected empty list, got: {data}", "ERROR")
                    return False
            else:
                self.log(f"❌ Wardrobe fetch failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Empty wardrobe test error: {str(e)}", "ERROR")
            return False
    
    def test_upload_clothing_item(self) -> bool:
        """Test uploading a clothing item"""
        self.log("Testing clothing item upload...")
        try:
            payload = {
                "user_id": TEST_USER_ID,
                "image_base64": TEST_IMAGE_BASE64,
                "metadata": {
                    "item_type": "shirt",
                    "color": "blue",
                    "material": "cotton",
                    "pattern": "solid",
                    "season": "all",
                    "style": "casual"
                }
            }
            
            response = self.session.post(f"{BACKEND_URL}/wardrobe/upload", json=payload)
            if response.status_code == 200:
                data = response.json()
                if "id" in data and data["user_id"] == TEST_USER_ID:
                    self.uploaded_items.append(data["id"])
                    self.log(f"✅ Upload successful: Item ID {data['id']}")
                    return True
                else:
                    self.log(f"❌ Upload response missing required fields: {data}", "ERROR")
                    return False
            else:
                self.log(f"❌ Upload failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Upload test error: {str(e)}", "ERROR")
            return False
    
    def test_get_wardrobe_with_items(self) -> bool:
        """Test getting wardrobe after uploading items"""
        self.log("Testing wardrobe retrieval with items...")
        try:
            response = self.session.get(f"{BACKEND_URL}/wardrobe", params={"user_id": TEST_USER_ID})
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list) and len(data) > 0:
                    found_item = any(item["id"] in self.uploaded_items for item in data)
                    if found_item:
                        self.log(f"✅ Wardrobe retrieval successful: Found {len(data)} items")
                        return True
                    else:
                        self.log(f"❌ Uploaded items not found in wardrobe", "ERROR")
                        return False
                else:
                    self.log(f"❌ Expected items in wardrobe, got: {data}", "ERROR")
                    return False
            else:
                self.log(f"❌ Wardrobe fetch failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Wardrobe retrieval test error: {str(e)}", "ERROR")
            return False
    
    def test_generate_outfit(self) -> Dict[str, Any]:
        """Test outfit generation"""
        self.log("Testing outfit generation...")
        try:
            payload = {
                "user_id": TEST_USER_ID,
                "occasion": "casual",
                "weather_temp": 20.0,
                "weather_condition": "Clear"
            }
            
            response = self.session.post(f"{BACKEND_URL}/outfits/generate", json=payload)
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "items" in data:
                    self.log(f"✅ Outfit generation successful: {data['id']}")
                    return data
                else:
                    self.log(f"❌ Outfit response missing required fields: {data}", "ERROR")
                    return None
            else:
                self.log(f"❌ Outfit generation failed: {response.status_code} - {response.text}", "ERROR")
                return None
        except Exception as e:
            self.log(f"❌ Outfit generation test error: {str(e)}", "ERROR")
            return None
    
    def test_save_outfit(self, outfit_data: Dict[str, Any]) -> bool:
        """Test saving an outfit"""
        self.log("Testing outfit saving...")
        try:
            # Prepare outfit for saving
            save_payload = {
                "user_id": TEST_USER_ID,
                "items": outfit_data.get("items", []),
                "weather_fit": outfit_data.get("weather_fit", "Good for weather"),
                "accessories": outfit_data.get("accessories", []),
                "style_notes": outfit_data.get("style_notes", "Test outfit")
            }
            
            response = self.session.post(f"{BACKEND_URL}/outfits/save", json=save_payload)
            if response.status_code == 200:
                data = response.json()
                if "id" in data:
                    self.saved_outfits.append(data["id"])
                    self.log(f"✅ Outfit save successful: {data['id']}")
                    return True
                else:
                    self.log(f"❌ Save response missing ID: {data}", "ERROR")
                    return False
            else:
                self.log(f"❌ Outfit save failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Outfit save test error: {str(e)}", "ERROR")
            return False
    
    def test_get_saved_outfits(self) -> bool:
        """Test getting saved outfits"""
        self.log("Testing saved outfits retrieval...")
        try:
            response = self.session.get(f"{BACKEND_URL}/outfits", params={"user_id": TEST_USER_ID})
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    found_outfit = any(outfit["id"] in self.saved_outfits for outfit in data)
                    if found_outfit or len(self.saved_outfits) == 0:
                        self.log(f"✅ Saved outfits retrieval successful: Found {len(data)} outfits")
                        return True
                    else:
                        self.log(f"❌ Saved outfits not found", "ERROR")
                        return False
                else:
                    self.log(f"❌ Expected list of outfits, got: {data}", "ERROR")
                    return False
            else:
                self.log(f"❌ Saved outfits fetch failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Saved outfits test error: {str(e)}", "ERROR")
            return False
    
    def test_weather_endpoint(self) -> bool:
        """Test weather endpoint"""
        self.log("Testing weather endpoint...")
        try:
            response = self.session.get(f"{BACKEND_URL}/weather", params={"city": "London"})
            if response.status_code == 200:
                data = response.json()
                required_fields = ["temperature", "condition", "humidity", "wind_speed", "city"]
                if all(field in data for field in required_fields):
                    self.log(f"✅ Weather endpoint successful: {data}")
                    return True
                else:
                    self.log(f"❌ Weather response missing fields: {data}", "ERROR")
                    return False
            else:
                self.log(f"❌ Weather fetch failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Weather test error: {str(e)}", "ERROR")
            return False
    
    def test_delete_clothing_item(self) -> bool:
        """Test deleting a clothing item"""
        if not self.uploaded_items:
            self.log("⚠️ No items to delete", "WARNING")
            return True
            
        self.log("Testing clothing item deletion...")
        try:
            item_id = self.uploaded_items[0]
            response = self.session.delete(f"{BACKEND_URL}/wardrobe/{item_id}")
            if response.status_code == 200:
                data = response.json()
                if "message" in data:
                    self.log(f"✅ Item deletion successful: {data['message']}")
                    self.uploaded_items.remove(item_id)
                    return True
                else:
                    self.log(f"❌ Delete response unexpected: {data}", "ERROR")
                    return False
            else:
                self.log(f"❌ Item deletion failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Item deletion test error: {str(e)}", "ERROR")
            return False
    
    def test_delete_outfit(self) -> bool:
        """Test deleting a saved outfit"""
        if not self.saved_outfits:
            self.log("⚠️ No outfits to delete", "WARNING")
            return True
            
        self.log("Testing outfit deletion...")
        try:
            outfit_id = self.saved_outfits[0]
            response = self.session.delete(f"{BACKEND_URL}/outfits/{outfit_id}")
            if response.status_code == 200:
                data = response.json()
                if "message" in data:
                    self.log(f"✅ Outfit deletion successful: {data['message']}")
                    self.saved_outfits.remove(outfit_id)
                    return True
                else:
                    self.log(f"❌ Delete response unexpected: {data}", "ERROR")
                    return False
            else:
                self.log(f"❌ Outfit deletion failed: {response.status_code} - {response.text}", "ERROR")
                return False
        except Exception as e:
            self.log(f"❌ Outfit deletion test error: {str(e)}", "ERROR")
            return False
    
    def cleanup(self):
        """Clean up test data"""
        self.log("Cleaning up test data...")
        
        # Delete remaining items
        for item_id in self.uploaded_items[:]:
            try:
                response = self.session.delete(f"{BACKEND_URL}/wardrobe/{item_id}")
                if response.status_code == 200:
                    self.uploaded_items.remove(item_id)
                    self.log(f"Cleaned up item: {item_id}")
            except Exception as e:
                self.log(f"Failed to cleanup item {item_id}: {str(e)}", "WARNING")
        
        # Delete remaining outfits
        for outfit_id in self.saved_outfits[:]:
            try:
                response = self.session.delete(f"{BACKEND_URL}/outfits/{outfit_id}")
                if response.status_code == 200:
                    self.saved_outfits.remove(outfit_id)
                    self.log(f"Cleaned up outfit: {outfit_id}")
            except Exception as e:
                self.log(f"Failed to cleanup outfit {outfit_id}: {str(e)}", "WARNING")
    
    def run_all_tests(self):
        """Run all backend tests"""
        self.log("=" * 60)
        self.log("STARTING DRESSERAI BACKEND API TESTS")
        self.log("=" * 60)
        
        test_results = {}
        
        # Test sequence
        test_results["health_check"] = self.test_health_check()
        test_results["empty_wardrobe"] = self.test_empty_wardrobe()
        test_results["upload_item"] = self.test_upload_clothing_item()
        test_results["wardrobe_with_items"] = self.test_get_wardrobe_with_items()
        
        # Generate outfit (store result for saving test)
        generated_outfit = self.test_generate_outfit()
        test_results["generate_outfit"] = generated_outfit is not None
        
        # Save outfit if generation was successful
        if generated_outfit:
            test_results["save_outfit"] = self.test_save_outfit(generated_outfit)
        else:
            test_results["save_outfit"] = False
            
        test_results["get_saved_outfits"] = self.test_get_saved_outfits()
        test_results["weather"] = self.test_weather_endpoint()
        test_results["delete_item"] = self.test_delete_clothing_item()
        test_results["delete_outfit"] = self.test_delete_outfit()
        
        # Cleanup
        self.cleanup()
        
        # Summary
        self.log("=" * 60)
        self.log("TEST RESULTS SUMMARY")
        self.log("=" * 60)
        
        passed = sum(1 for result in test_results.values() if result)
        total = len(test_results)
        
        for test_name, result in test_results.items():
            status = "✅ PASS" if result else "❌ FAIL"
            self.log(f"{test_name}: {status}")
        
        self.log(f"\nOverall: {passed}/{total} tests passed")
        
        if passed == total:
            self.log("🎉 ALL TESTS PASSED!")
            return True
        else:
            self.log(f"⚠️ {total - passed} TESTS FAILED")
            return False

def main():
    """Main test runner"""
    tester = DresserAITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    exit(main())