import React, { useEffect, useState } from "react";
import { View,Text,StyleSheet,TouchableOpacity,FlatList,useWindowDimensions,ActivityIndicator} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AlbumCard } from "../components/AlbumCard";
import { StateView } from "../components/StateView";
import { getExploreAlbums, getCoverUrl, getArtistName } from "../api/client";
import { UnifiedMusicItem } from "../storage";
import { useMusic } from "../storage/MusicContext";
import { COLORS } from "../constants/theme";
import { useNavigation } from "@react-navigation/native";
import { MBRelease } from "../api/types";
import type { RootNavigation } from "../navigation/Navigator";

export const AllAlbumsScreen = () => {
  const { openDetail } = useMusic();
  const [exploreAlbums, setExploreAlbums] = useState<MBRelease[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);
  // API'ye "Kaldığım yerden sonraki verileri getir" der. İlk başta 0'dır (ilk 16 albüm), sayfa aşağı kaydırıldıkça 16, 32, 48 şeklinde artar.
  const [offset, setOffset] = useState<number>(0);
  // Kullanıcı en alta geldiğinde birden fazla istek atıp uygulamanın donmasını ve limit sorunu yaşanmasını engeller yani kilid mekanizması sağlar.
  const [isFetchingMore, setIsFetchingMore] = useState<boolean>(false);
  // Sunucuda daha fazla albüm kalıp kalmadığını kontrol eder. Gelen albüm sayısı 16'dan azsa veya boşsa false olur ve gereksiz istek atılmasını durdurur.
  const [hasMore, setHasMore] = useState<boolean>(true);

  const navigation = useNavigation<RootNavigation>();
  const PAGE_LIMIT = 16; // 2 sütuna tam bölünmesi için 16 oluyor
  const { width } = useWindowDimensions();

  const PADDING = 16;
  const GAP = 12;
  const itemSize = (width - (PADDING * 2) - GAP) / 2;

  const fetchAlbums = async () => {
    setIsLoading(true);
    setIsError(false);
    setOffset(0);
    setHasMore(true);

    try {
      const albums = await getExploreAlbums("tag:rock", PAGE_LIMIT, 0);
      setExploreAlbums(albums);
      if (albums.length < PAGE_LIMIT) {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Albüm çekme hatası:", error);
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
      const newAlbums = await getExploreAlbums("tag:rock", PAGE_LIMIT, nextOffset);

      if (newAlbums.length === 0) {
        setHasMore(false);
      } else {
        // Aynı albüm iki sayfada da gelebiliyor; listede zaten olanları eklemiyoruz (aynı key uyarısını da önler)
        setExploreAlbums((prev) => {
          const existingIds = new Set(prev.map((a) => a.id));
          const uniqueNewAlbums = newAlbums.filter((a) => !existingIds.has(a.id));
          return [...prev, ...uniqueNewAlbums];
        });
        setOffset(nextOffset);
        if (newAlbums.length < PAGE_LIMIT) {
          setHasMore(false);
        }
      }
    } catch (error) {
      console.error("Daha fazla albüm çekerken hata:", error);
    } finally {
      setIsFetchingMore(false);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, []);
  // karta tıklayınca son görüntülenenler listesine eklemek için
  const handleAlbumPress = async (album: MBRelease) => {
    const coverUrl = getCoverUrl(album.id);
    const artistName = getArtistName(album["artist-credit"]);

    const newItem: UnifiedMusicItem = {
      id: album.id,
      name: album.title,
      type: "release",
      imageUrl: coverUrl,
      subtitle: `${artistName.toUpperCase()} • ${album.date ? album.date.substring(0, 4) : "ALBUM"}`,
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
        <Text style={styles.headerTitle}>Tüm Albümler</Text>
      </View>

      {isLoading ? (
        <StateView type="loading" />
      ) : isError ? (
        <StateView
          type="error"
          title="Albümler Yüklenemedi"
          subtitle="Veri getirilirken bir hata oluştu."
          onRetry={fetchAlbums}
        />
      ) : exploreAlbums.length === 0 ? (
        <StateView
          type="empty"
          title="Albüm Bulunamadı"
          subtitle="Şu anda görüntülenecek albüm yok."
        />
      ) : (
        <FlatList
          data={exploreAlbums}
          keyExtractor={(item, index) => item.id || index.toString()}
          numColumns={2} // 2 sütunlu grid
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          renderItem={({ item }) => (
            <AlbumCard
              id={item.id}
              title={item.title}
              artistName={getArtistName(item["artist-credit"], "Sanatçı")}
              year={item.date ? item.date.substring(0, 4) : undefined}
              size={itemSize}
              onPress={() => handleAlbumPress(item)}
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
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  footerLoader: {
    paddingVertical: 16,
    alignItems: "center",
  },
});