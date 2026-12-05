import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

import { useMusic } from "../storage/MusicContext";
import { UnifiedMusicItem } from "../storage";
import { COLORS } from "../constants/theme";
import { RoundImage } from "../components/RoundImage";
import { SquareImage } from "../components/SquareImage";
import { StateView } from "../components/StateView";
import type { RootNavigation } from "../navigation/Navigator";

type FilterType = "Tümü" | "Sanatçı" | "Albüm" | "Şarkı";

export const FavoritesScreen = () => {
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("Tümü");
  const { favorites, toggleFav, clearFavs, openDetail } = useMusic();
  const navigation = useNavigation<RootNavigation>();

  // Filtreleme mantığı
  const filteredFavorites = favorites.filter((item: UnifiedMusicItem) => {
    switch (selectedFilter) {
      case "Sanatçı":
        return item.type === "artist";
      case "Albüm":
        return item.type === "release";
      case "Şarkı":
        return item.type === "recording";
      default:
        return true;
    }
  });

  const renderItem = (item: UnifiedMusicItem) => {
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.favoriteItem}
        activeOpacity={0.7}
        onPress={() => openDetail(item, navigation)}
      >
        {item.type === "artist" ? (
          <RoundImage source={item.imageUrl} size={56} />
        ) : (
          <SquareImage source={item.imageUrl} size={56} />
        )}

        <View style={styles.textContainer}>
          <Text style={styles.favoriteItemText} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.favoriteItemSubtitle} numberOfLines={1}>
            {item.subtitle || item.type?.toUpperCase() || "BİLİNMEYEN"}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => toggleFav(item)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.removeButton}>Kaldır</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.main}>
      {/* Başlık & Temizle */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Favoriler</Text>
        {favorites.length > 0 && (
          <TouchableOpacity onPress={clearFavs}>
            <Text style={styles.headerButton}>Tümünü Temizle</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Kategori Filtreleri */}
      <View style={styles.filterContainer}>
        {(["Tümü", "Sanatçı", "Albüm", "Şarkı"] as FilterType[]).map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[
              styles.filterButton,
              selectedFilter === filter && styles.selectedFilterButton,
            ]}
            onPress={() => setSelectedFilter(filter)}
          >
            <Text
              style={[
                styles.filterButtonText,
                selectedFilter === filter && styles.selectedFilterText,
              ]}
            >
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {/* Liste veya Boş Durum */}
      {filteredFavorites.length === 0 ? (
        <StateView
          subtitle="Favori eklemek için ilgili kartlardaki kalp butonuna tıklayın."
          title="Favori Yok"
          type="empty"
        />
      ) : (
        <FlatList
          data={filteredFavorites}
          renderItem={({ item }) => renderItem(item)}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  headerText: {
    fontSize: 34,
    fontWeight: "bold",
    color: COLORS.text,
  },
  headerButton: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.error,
  },
  filterContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 8,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: COLORS.secondary,
  },
  selectedFilterButton: {
    backgroundColor: COLORS.primary,
  },
  // Seçili filtrede sarı zemin üstünde açık renk yazı okunmuyordu, koyu yapıyoruz
  selectedFilterText: {
    color: COLORS.background,
  },
  filterButtonText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
  },
  favoriteItem: {
    flexDirection: "row",
    padding: 16,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  textContainer: {
    flex: 1,
    marginLeft: 14,
    justifyContent: "center",
  },
  favoriteItemText: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },
  favoriteItemSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  removeButton: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.error,
    paddingLeft: 10,
  },
});