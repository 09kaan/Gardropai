import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSize } from '../constants/colors';
import { Outfit, ClothingItem } from '../services/api';

interface OutfitCardProps {
  outfit: Outfit;
  wardrobeItems: ClothingItem[];
  onDelete?: () => void;
}

export default function OutfitCard({ outfit, wardrobeItems, onDelete }: OutfitCardProps) {
  const getItemById = (itemId: string) => {
    return wardrobeItems.find(item => item.id === itemId);
  };

  return (
    <View style={styles.card}>
      {onDelete && (
        <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
          <Ionicons name="close-circle-outline" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>
      )}
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.itemsScroll}>
        {outfit.items.map((outfitItem, index) => {
          const item = getItemById(outfitItem.itemId);
          if (!item) {
            console.warn(`Item ${outfitItem.itemId} not found in wardrobe`);
            return null;
          }
          
          return (
            <View key={index} style={styles.itemContainer}>
              <Image
                source={{ uri: item.image_base64 }}
                style={styles.itemImage}
                resizeMode="cover"
              />
              <Text style={styles.itemReason} numberOfLines={2}>
                {outfitItem.reason}
              </Text>
            </View>
          );
        })}
      </ScrollView>
      
      {outfit.style_notes && (
        <View style={styles.notesSection}>
          <View style={styles.notesHeader}>
            <Ionicons name="sparkles" size={14} color={Colors.accent} />
            <Text style={styles.notesTitle}>Style Notes</Text>
          </View>
          <Text style={styles.notesText}>{outfit.style_notes}</Text>
        </View>
      )}
      
      {outfit.weather_fit && (
        <View style={styles.infoRow}>
          <Ionicons name="partly-sunny-outline" size={14} color={Colors.textSecondary} />
          <Text style={styles.infoText}>{outfit.weather_fit}</Text>
        </View>
      )}
      
      {outfit.accessories && outfit.accessories.length > 0 && (
        <View style={styles.infoRow}>
          <Ionicons name="watch-outline" size={14} color={Colors.textSecondary} />
          <Text style={styles.infoText}>{outfit.accessories.join(', ')}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  deleteButton: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    zIndex: 1,
    padding: Spacing.xs,
  },
  itemsScroll: {
    marginBottom: Spacing.md,
  },
  itemContainer: {
    marginRight: Spacing.md,
    width: 100,
  },
  itemImage: {
    width: 100,
    height: 120,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.backgroundSecondary,
    marginBottom: Spacing.xs,
  },
  itemReason: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },
  notesSection: {
    backgroundColor: Colors.backgroundSecondary,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  notesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
    gap: 4,
  },
  notesTitle: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.text,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  notesText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.xs,
  },
  infoText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    flex: 1,
  },
});