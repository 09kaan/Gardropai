import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSize } from '../../constants/colors';
import { ClothingItem, Outfit, getWardrobe, generateOutfit, saveOutfit, getWeather } from '../../services/api';
import OutfitCard from '../../components/OutfitCard';

export default function GenerateScreen() {
  const [wardrobeItems, setWardrobeItems] = useState<ClothingItem[]>([]);
  const [generatedOutfit, setGeneratedOutfit] = useState<Outfit | null>(null);
  const [loading, setLoading] = useState(false);
  const [occasion, setOccasion] = useState('Casual');
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState<any>(null);

  const occasions = ['Casual', 'Formal', 'Sporty', 'Date Night', 'Work', 'Party'];

  useEffect(() => {
    loadWardrobe();
  }, []);

  const loadWardrobe = async () => {
    try {
      const data = await getWardrobe();
      setWardrobeItems(data);
    } catch (e) { console.error(e); }
  };

  const fetchWeather = async () => {
    if (!city.trim()) return;
    try {
      const weather = await getWeather(city);
      setWeatherData(weather);
    } catch (e) { Alert.alert('Error', 'Could not fetch weather'); }
  };

  const handleGenerate = async () => {
    if (wardrobeItems.length === 0) {
      Alert.alert('Closet Empty', 'Add clothes to your wardrobe first.');
      return;
    }
    setLoading(true);
    setGeneratedOutfit(null); // Clear previous result
    try {
      const outfit = await generateOutfit(weatherData?.temperature, weatherData?.condition, occasion);
      setGeneratedOutfit(outfit);
    } catch (error) {
      Alert.alert('Error', 'Stylist could not generate an outfit.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if(generatedOutfit) await saveOutfit(generatedOutfit);
    Alert.alert("Saved", "Outfit added to your Lookbook.");
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{flex:1}}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          
          <Text style={styles.title}>AI Stylist</Text>
          <Text style={styles.subtitle}>Curate your perfect look</Text>

          {/* Occasion Selector */}
          <View style={styles.section}>
            <Text style={styles.label}>Occasion</Text>
            <View style={styles.chipContainer}>
              {occasions.map((occ) => (
                <TouchableOpacity
                  key={occ}
                  style={[styles.chip, occasion === occ && styles.chipActive]}
                  onPress={() => setOccasion(occ)}
                >
                  <Text style={[styles.chipText, occasion === occ && styles.chipTextActive]}>
                    {occ}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Weather Input */}
          <View style={styles.section}>
            <Text style={styles.label}>Weather Context</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="location-outline" size={20} color={Colors.textSecondary} />
              <TextInput
                style={styles.input}
                placeholder="City (e.g. Paris, New York)"
                placeholderTextColor={Colors.textLight}
                value={city}
                onChangeText={setCity}
                onBlur={fetchWeather} // Auto-fetch on blur
              />
            </View>
            {weatherData && (
              <View style={styles.weatherBadge}>
                <Text style={styles.weatherText}>
                  {weatherData.temperature}°C • {weatherData.condition}
                </Text>
              </View>
            )}
          </View>

          {/* Generate Action */}
          <TouchableOpacity 
            style={[styles.generateBtn, loading && styles.disabledBtn]} 
            onPress={handleGenerate}
            disabled={loading}
          >
             {loading ? (
                <ActivityIndicator color={Colors.white} />
             ) : (
                <Text style={styles.generateBtnText}>Curate Outfit</Text>
             )}
          </TouchableOpacity>

          {/* Result Area */}
          {generatedOutfit && (
            <View style={styles.resultContainer}>
               <View style={styles.resultHeader}>
                 <Text style={styles.resultTitle}>Your Look</Text>
                 <TouchableOpacity onPress={handleSave}>
                    <Text style={styles.saveLink}>Save to Lookbook</Text>
                 </TouchableOpacity>
               </View>
               <OutfitCard outfit={generatedOutfit} wardrobeItems={wardrobeItems} />
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '800', // Bold fashion font
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  chipActive: {
    backgroundColor: Colors.primary, // Black active state
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  chipTextActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    backgroundColor: Colors.surface,
  },
  input: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  weatherBadge: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  weatherText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  generateBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  generateBtnText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  resultContainer: {
    marginTop: Spacing.xxl,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: Spacing.md,
  },
  resultTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  saveLink: {
    color: Colors.accent,
    fontWeight: '600',
    fontSize: FontSize.sm,
  },
});