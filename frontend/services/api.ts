// frontend/services/api.ts

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- ENV KEYS --- //

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
const OPENWEATHER_API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;

// --- TYPES --- //

export interface ClothingMetadata {
  item_type: string;
  color: string;
  material?: string;
  pattern?: string;
  season?: string;
  style?: string;
}

export interface ClothingItem {
  id: string;
  user_id: string;
  image_base64: string;
  metadata: ClothingMetadata;
  created_at: string;
}

export interface OutfitItem {
  itemId: string;
  reason: string;
}

export interface Outfit {
  id: string;
  user_id: string;
  items: OutfitItem[];
  weather_fit?: string;
  accessories?: string[];
  style_notes?: string;
  created_at: string;
}

export interface WeatherData {
  temperature: number;
  condition: string;
  humidity: number;
  wind_speed: number;
  city: string;
}

// --- LOCAL STORAGE KEYS --- //

const WARDROBE_KEY = 'dresserai_wardrobe_items';
const OUTFITS_KEY = 'dresserai_saved_outfits';

// --- HELPER STORAGE FONKSİYONLARI --- //

async function loadArray<T>(key: string): Promise<T[]> {
  const json = await AsyncStorage.getItem(key);
  if (!json) return [];
  try {
    return JSON.parse(json) as T[];
  } catch (err) {
    console.warn(`❗ Failed to parse AsyncStorage for key ${key}:`, err);
    return [];
  }
}

async function saveArray<T>(key: string, data: T[]): Promise<void> {
  const json = JSON.stringify(data);
  const sizeInBytes = new Blob([json]).size;
  const sizeInMB = sizeInBytes / 1024 / 1024;
  
  if (sizeInMB > 5) {
    throw new Error(
      `Storage limit exceeded: ${sizeInMB.toFixed(2)}MB. ` +
      `Please delete some items to free up space.`
    );
  }
  
  await AsyncStorage.setItem(key, json);
}

// Güvenli ID üretici - collision riski çok düşük
function generateId() {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${Math.random().toString(36).substr(2, 9)}`;
}

// JSON parse için güvenli yardımcı
function safeJsonParse<T = any>(text: string, fallback: T): T {
  try {
    return JSON.parse(text) as T;
  } catch (err) {
    console.warn('❗ JSON parse error, using fallback:', err, text);
    return fallback;
  }
}

// --- OPENAI PROMPTLARI --- //

const CLOTHING_VISION_PROMPT = `
You are a fashion vision assistant. Analyze the clothing item in the image and return ONLY a JSON object:

{
  "item_type": "shirt | pants | shoes | jacket | dress | hoodie | sweater | skirt | shorts | other",
  "color": "primary color in english",
  "material": "cotton | denim | leather | wool | polyester | knit | unknown",
  "pattern": "solid | striped | plaid | floral | polka dot | graphic | textured | unknown",
  "season": "summer | winter | spring | fall | all",
  "style": "casual | formal | streetwear | sporty | elegant | business | party | lounge"
}

No extra text, no markdown, no explanation.
`;

const OUTFIT_STYLIST_SYSTEM = `
You are a professional fashion stylist.
Always return ONLY valid JSON, no markdown, no extra commentary.
`;

function buildWardrobeDescription(items: ClothingItem[]): string {
  if (!items.length) return 'No items.';
  return items
    .map((item) => {
      const m = item.metadata || {};
      return `ID: ${item.id} - ${m.item_type || 'item'}: ${m.color || 'unknown'} ${m.material || ''} (${m.style || 'casual'} style, ${m.season || 'all'} season)`;
    })
    .join('\n');
}

// --- 1) CLOSET / WARDROBE FONKSİYONLARI --- //

// Fotoğraf seçince çağrılan fonksiyon
export const uploadClothingItem = async (
  imageBase64: string
): Promise<ClothingItem> => {
  let metadata: ClothingMetadata = {
    item_type: 'clothing',
    color: 'unknown',
    material: 'unknown',
    pattern: 'solid',
    season: 'all',
    style: 'casual',
  };

  // OpenAI Vision ile analiz
  if (OPENAI_API_KEY) {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are a fashion vision assistant. Return only valid JSON.',
            },
            {
              role: 'user',
              // OpenAI multi-part content: text + input_image
              content: [
                { type: 'text', text: CLOTHING_VISION_PROMPT },
                {
                  type: 'image_url',
                  image_url:  imageBase64 // "data:image/jpeg;base64,...."
                  
                },
              ],
            },
          ],
          temperature: 0.1,
          max_tokens: 300,
        },
        {
          headers: {
            Authorization: `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json',
          },
          timeout: 60000,
        }
      );

      // content bazen string bazen array olabilir, ikisini de handle edelim
      const messageContent = response.data?.choices?.[0]?.message?.content;

      let raw = '';
      if (Array.isArray(messageContent)) {
        // { type: 'text', text: '...' } parçaları olabilir
        raw = messageContent
          .map((part: any) => part.text || '')
          .join('\n')
          .trim();
      } else if (typeof messageContent === 'string') {
        raw = messageContent.trim();
      }

      if (raw) {
        // markdown ```json bloklarını temizle
        let text = raw;
        if (text.startsWith('```')) {
          const parts = text.split('```');
          text = parts[1] || text;
          if (text.trim().startsWith('json')) {
            text = text.trim().slice(4).trim();
          }
        }

        const parsed = safeJsonParse<Partial<ClothingMetadata>>(text, metadata);

        metadata = {
          item_type: parsed.item_type || metadata.item_type,
          color: parsed.color || metadata.color,
          material: parsed.material || metadata.material,
          pattern: parsed.pattern || metadata.pattern,
          season: parsed.season || metadata.season,
          style: parsed.style || metadata.style,
        };
      }
    } catch (e) {
      console.log('OpenAI Vision error, using fallback metadata:', e);
      // fallback metadata yukarıda
    }
  } else {
    console.log('No OPENAI_API_KEY set, using mock metadata.');
  }

  const newItem: ClothingItem = {
    id: generateId(),
    user_id: 'local_user',
    image_base64: imageBase64,
    metadata,
    created_at: new Date().toISOString(),
  };

  const current = await loadArray<ClothingItem>(WARDROBE_KEY);
  await saveArray(WARDROBE_KEY, [newItem, ...current]);

  return newItem;
};

export const getWardrobe = async (): Promise<ClothingItem[]> => {
  return loadArray<ClothingItem>(WARDROBE_KEY);
};

export const deleteClothingItem = async (itemId: string): Promise<void> => {
  const current = await loadArray<ClothingItem>(WARDROBE_KEY);
  const filtered = current.filter((item) => item.id !== itemId);
  await saveArray(WARDROBE_KEY, filtered);
};

// --- 2) OUTFIT GENERATION + LOOKBOOK --- //

export const generateOutfit = async (
  weatherTemp?: number,
  weatherCondition?: string,
  occasion: string = 'casual'
): Promise<Outfit> => {
  const wardrobeItems = await getWardrobe();
  if (!wardrobeItems.length) {
    throw new Error('No items in wardrobe');
  }

  let weatherDesc = '';
  if (typeof weatherTemp === 'number') {
    weatherDesc = `Weather: ${weatherCondition || 'unknown'} at ${weatherTemp}°C.`;
  }

  // OpenAI yoksa basit mock kombin
  if (!OPENAI_API_KEY) {
    const first = wardrobeItems[0];
    return {
      id: generateId(),
      user_id: 'local_user',
      items: [{ itemId: first.id, reason: 'First available item.' }],
      weather_fit: weatherDesc || 'No weather data.',
      accessories: ['watch'],
      style_notes: 'Simple fallback outfit (no AI).',
      created_at: new Date().toISOString(),
    };
  }

  const wardrobeDesc = buildWardrobeDescription(wardrobeItems);

  const userPrompt = `
Wardrobe:
${wardrobeDesc}

${weatherDesc}

Occasion: ${occasion}

Create an outfit by selecting items that work well together. Consider:
- Color coordination
- Style compatibility
- Weather appropriateness
- Occasion suitability

Return ONLY a JSON object with this structure:

{
  "outfit": [
    { "itemId": "<id of clothing item from wardrobe>", "reason": "<why this item>" }
  ],
  "weatherFit": "<weather suitability>",
  "accessories": ["<accessory1>", "<accessory2>"],
  "styleNotes": "<overall style description>"
}
`;

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: OUTFIT_STYLIST_SYSTEM },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 600,
      },
      {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000, // 30 second timeout
      }
    );

    const messageContent = response.data?.choices?.[0]?.message?.content;

    let raw = '';
    if (Array.isArray(messageContent)) {
      raw = messageContent
        .map((part: any) => part.text || '')
        .join('\n')
        .trim();
    } else if (typeof messageContent === 'string') {
      raw = messageContent.trim();
    }

    if (raw.startsWith('```')) {
      let text = raw.split('```')[1] || raw;
      if (text.trim().startsWith('json')) {
        text = text.trim().slice(4).trim();
      }
      raw = text.trim();
    }

    type OutfitAIResponse = {
      outfit?: { itemId?: string; item_id?: string; reason?: string }[];
      weatherFit?: string;
      accessories?: string[];
      styleNotes?: string;
    };

    const parsed = safeJsonParse<OutfitAIResponse>(raw, {
      outfit: [],
      weatherFit: '',
      accessories: [],
      styleNotes: '',
    });

    const items: OutfitItem[] =
      (parsed.outfit || [])
        .map((i) => ({
          itemId: i.itemId || i.item_id || '',
          reason: i.reason || '',
        }))
        .filter((i) => !!i.itemId) || [];

    const outfit: Outfit = {
      id: generateId(),
      user_id: 'local_user',
      items,
      weather_fit: parsed.weatherFit || '',
      accessories: parsed.accessories || [],
      style_notes: parsed.styleNotes || '',
      created_at: new Date().toISOString(),
    };

    return outfit;
  } catch (e) {
    console.log('OpenAI outfit generation error, fallback:', e);
    const first = wardrobeItems[0];
    return {
      id: generateId(),
      user_id: 'local_user',
      items: [{ itemId: first.id, reason: 'Fallback outfit due to error.' }],
      weather_fit: weatherDesc || 'Error using weather data.',
      accessories: ['watch'],
      style_notes: 'Simple fallback outfit due to AI error.',
      created_at: new Date().toISOString(),
    };
  }
};

export const saveOutfit = async (outfit: Outfit): Promise<Outfit> => {
  const current = await loadArray<Outfit>(OUTFITS_KEY);
  let finalOutfit = outfit;

  if (!outfit.id) {
    finalOutfit = { ...outfit, id: generateId() };
  }

  await saveArray(OUTFITS_KEY, [finalOutfit, ...current]);
  return finalOutfit;
};

export const getSavedOutfits = async (): Promise<Outfit[]> => {
  return loadArray<Outfit>(OUTFITS_KEY);
};

export const deleteOutfit = async (outfitId: string): Promise<void> => {
  const current = await loadArray<Outfit>(OUTFITS_KEY);
  const filtered = current.filter((o) => o.id !== outfitId);
  await saveArray(OUTFITS_KEY, filtered);
};

// --- 3) WEATHER --- //

export const getWeather = async (city: string): Promise<WeatherData> => {
  if (!city.trim()) {
    throw new Error('City is required');
  }

  if (!OPENWEATHER_API_KEY) {
    // Mock hava durumu
    return {
      temperature: 20,
      condition: 'Clear',
      humidity: 50,
      wind_speed: 10,
      city,
    };
  }

  const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
    params: {
      q: city,
      appid: OPENWEATHER_API_KEY,
      units: 'metric',
    },
    timeout: 10000,
  });

  const data = response.data;

  return {
    temperature: data.main.temp,
    condition: data.weather[0].main,
    humidity: data.main.humidity,
    wind_speed: data.wind.speed,
    city,
  };
};

export default {};
