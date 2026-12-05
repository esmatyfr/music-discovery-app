import React, { useEffect, useState } from "react";
import {View,Text,StyleSheet,TouchableOpacity,FlatList,useWindowDimensions,ActivityIndicator} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArtistListItem } from "../components/ArtistListItem";
import { StateView } from "../components/StateView";
import { getExploreArtists, getArtistImage } from "../api/client";
import { UnifiedMusicItem } from "../storage";
import { useMusic } from "../storage/MusicContext";
import { COLORS } from "../constants/theme";
import { useNavigation } from "@react-navigation/native";
import { MBArtist } from "../api/types";
import type { RootNavigation } from "../navigation/Navigator";

export const AllArtistsScreen = () => {
  const { openDetail } = useMusic();
  const [exploreArtists, setExploreArtists] = useState<MBArtist[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);
  const [offset, setOffset] = useState<number>(0);
  const [isFetchingMore, setIsFetchingMore] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const navigation = useNavigation<RootNavigation>();
  const PAGE_LIMIT = 15; 

  const { height } = useWindowDimensions();
  const itemHeight = height * 0.12;

  const fetchArtists = async () => {
    setIsLoading(true);
    setIsError(false);
    setOffset(0);
    setHasMore(true);

    try {
      const artists = await getExploreArtists("tag:rock", PAGE_LIMIT, 0);
      setExploreArtists(artists);
      if (artists.length < PAGE_LIMIT) {
        setHasMore(false); 
      }
    } catch (error) {
      console.error("Veri çekme hatası:", error);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadMore = async () => {
    if (isFetchingMore || !hasMore || isLoading) return;

    setIsFetchingMore(true);
    const nextOffset = offset + PAGE_LIMIT;

    try {
      const newArtists = await getExploreArtists("tag:rock", PAGE_LIMIT, nextOffset);

      if (newArtists.length === 0) {
        setHasMore(false);
      } else {
        // Aynı sanatçı iki sayfada da gelebiliyor; listede zaten olanları eklemiyoruz (aynı key uyarısını da önler)
        setExploreArtists((prev) => {
          const existingIds = new Set(prev.map((a) => a.id));
          const uniqueNewArtists = newArtists.filter((a) => !existingIds.has(a.id));
          return [...prev, ...uniqueNewArtists];
        });
        setOffset(nextOffset);
        if (newArtists.length < PAGE_LIMIT) {
          setHasMore(false);
        }
      }
    } catch (error) {
      console.error("Daha fazla veri çekerken hata:", error);
    } finally {
      setIsFetchingMore(false);
    }
  };

  useEffect(() => {
    fetchArtists();
  }, []);

  const handleArtistPress = async (artist: MBArtist) => {
    const realImageUrl = await getArtistImage(artist.name);

    const newItem: UnifiedMusicItem = {
      id: artist.id,
      name: artist.name,
      type: "artist",
      imageUrl: realImageUrl || undefined,
      subtitle: artist.tags?.[0]?.name?.toUpperCase() || "ARTIST",
    };

    // Context üzerinden açıyoruz: hem son görüntülenenlere ekler (ana sayfa da anında güncellenir) hem detay sayfasına gider
    await openDetail(newItem, navigation);
  };

  const renderFooter = () => {
    if (!isFetchingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={COLORS?.primary || "#FF4D67"} />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.main}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Geri Dön</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tüm Sanatçılar</Text>
      </View>

      {isLoading ? (
        <StateView type="loading" />
      ) : isError ? (
        <StateView
          type="error"
          title="Sanatçılar Yüklenemedi"
          subtitle="Veri getirilirken bir hata oluştu."
          onRetry={fetchArtists}
        />
      ) : exploreArtists.length === 0 ? (
        <StateView
          type="empty"
          title="Sanatçı Bulunamadı"
          subtitle="Şu anda görüntülenecek sanatçı yok."
        />
      ) : (
        <FlatList
          data={exploreArtists}
          keyExtractor={(item, index) => item.id || index.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5} 
          ListFooterComponent={renderFooter}
          renderItem={({ item }) => (
            <ArtistListItem
              name={item.name}
              country={item.country || "GLOBAL"}
              type={item.type || item.tags?.[0]?.name || "GROUP"}
              height={itemHeight}
              onPress={() => handleArtistPress(item)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: COLORS?.background || "#0D111A",
    paddingHorizontal: 16,
  },
  header: {
    paddingVertical: 12,
    marginBottom: 8,
  },
  backButton: {
    marginBottom: 8,
  },
  backText: {
    color: COLORS?.primary || "#FF4D67",
    fontSize: 16,
    fontWeight: "600",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
  },
  listContent: {
    paddingBottom: 24,
    gap: 8,
  },
  // DÜZENLEME: Sadece sayfalama spinner'ının dikey boşluğu eklendi
  footerLoader: {
    paddingVertical: 16,
    alignItems: "center",
  },
});