import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { launchImageLibraryAsync, MediaTypeOptions, requestMediaLibraryPermissionsAsync } from 'expo-image-picker';
import { Colors, Spacing, BorderRadius, FontSize } from '../../constants/colors';
import { ClothingItem, getWardrobe, uploadClothingItem, deleteClothingItem } from '../../services/api';
import ClothingCard from '../../components/ClothingCard';

export default function WardrobeScreen() {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadWardrobe = async () => {
    try {
      const data = await getWardrobe();
      setItems(data);
    } catch (error) {
      console.error('Error loading wardrobe:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadWardrobe();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadWardrobe();
  }, []);

  const pickImage = async () => {
    const { status } = await requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photos');
      return;
    }

    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [3, 4], // Portrait aspect ratio looks better for fashion
        quality: 0.5, // Reduced quality for smaller file size
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        setUploading(true);
        console.log('Image selected, uploading...');
        const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
        console.log('Base64 size:', base64Image.length);
        
        const uploadedItem = await uploadClothingItem(base64Image);
        setItems([uploadedItem, ...items]);
        Alert.alert('Success', 'Item added to your closet!');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      const errorMessage = error?.response?.data?.detail || error?.message || 'Unknown error';
      Alert.alert('Upload Failed', `Error: ${errorMessage}\n\nPlease try with a smaller image or check your internet connection.`);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (itemId: string) => {
    Alert.alert('Remove Item', 'Delete this item from your closet?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive',
        onPress: async () => {
          await deleteClothingItem(itemId);
          setItems(items.filter(i => i.id !== itemId));
        }
      }
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Closet</Text>
        <Text style={styles.headerSubtitle}>{items.length} Items</Text>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="shirt-outline" size={48} color={Colors.textLight} />
          <Text style={styles.emptyText}>Your closet is empty.</Text>
          <TouchableOpacity style={styles.uploadBtnSmall} onPress={pickImage}>
            <Text style={styles.uploadBtnTextSmall}>Add First Item</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          numColumns={2} // Grid Layout
          columnWrapperStyle={styles.row} // Space between columns
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
               <ClothingCard item={item} onDelete={() => handleDelete(item.id)} />
            </View>
          )}
        />
      )}

      {/* Floating Action Button - Minimalist */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={pickImage}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <Ionicons name="add" size={30} color={Colors.white} />
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 100, // Space for FAB
  },
  row: {
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%', // Leaves 4% gap total
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
  },
  uploadBtnSmall: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.round,
  },
  uploadBtnTextSmall: {
    color: Colors.white,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: Spacing.lg,
    right: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.primary, // Black button
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
});