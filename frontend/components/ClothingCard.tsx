import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Spacing, FontSize } from '../constants/colors';
import { ClothingItem } from '../services/api';

interface Props {
  item: ClothingItem;
  onDelete: () => void;
}

export default function ClothingCard({ item, onDelete }: Props) {
  const handleDelete = (e: any) => {
    e?.stopPropagation?.();
    onDelete();
  };

  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.image_base64 }} style={styles.image} resizeMode="cover" />
        <TouchableOpacity 
          style={styles.deleteButton} 
          onPress={handleDelete}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="close-circle" size={24} color="rgba(0,0,0,0.6)" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.info}>
        <Text style={styles.type} numberOfLines={1}>{item.metadata.item_type}</Text>
        <Text style={styles.meta}>
          {item.metadata.color} • {item.metadata.season}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    // Minimalist shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  imageContainer: {
    height: 180, // Taller, more editorial aspect ratio
    width: '100%',
    backgroundColor: Colors.backgroundSecondary,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  deleteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: BorderRadius.round,
    padding: 4,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  info: {
    padding: Spacing.sm,
  },
  type: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
    textTransform: 'capitalize',
  },
  meta: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    textTransform: 'capitalize',
  },
});