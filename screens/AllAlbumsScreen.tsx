import React, { useEffect, useState } from "react";
import { View,Text,StyleSheet,TouchableOpacity,FlatList,useWindowDimensions,ActivityIndicator} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SquareImage } from "../components/SquareImage";
import { StateView } from "../components/StateView";
import { getExploreAlbums, getAlbumImage } from "../api/client";
import { addRecentlyViewed, UnifiedMusicItem } from "../storage";
import { COLORS } from "../constants/theme";
import { useNavigation } from "@react-navigation/native";

interface AlbumGridItemProps {
  id: string;
  title: string;
  artistName?: string;
  year?: string;
  size: number;
  onPress?: () => void;
}

export const AlbumGridItem = ({id,title,artistName = "Bilinmeyen Sanatçı",year,size,onPress,}: AlbumGridItemProps) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    // önce MusicBrainz ID'siyle Cover Art Archive'den arar orada yoksa title ile Deezer üzerinden bulup getirir.
    getAlbumImage(id, title).then((url) => {
      if (isMounted && url) setImageUrl(url);
    });
    return () => {
      isMounted = false;
    };
  }, [id, title]);
  // gelen veride sanatçı veya yıl yoksa aradaki • işaretinin havada tek başına kalmasını önler.
  const subtitle = [artistName, year].filter(Boolean).join(" • ");

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[styles.gridItem, { width: size }]}
      onPress={onPress}
    >
      <View style={[styles.imageContainer, { width: size, height: size }]}>
        <SquareImage source={imageUrl || undefined} size={size} />
      </View>

      <Text style={styles.albumTitle} numberOfLines={1}>
        {title || "İsimsiz Albüm"}
      </Text>
      
      {subtitle ? (
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
};

export const AllAlbumsScreen = () => {
  const [exploreAlbums, setExploreAlbums] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);
  // API'ye "Kaldığım yerden sonraki verileri getir" der. İlk başta 0'dır (ilk 16 albüm), sayfa aşağı kaydırıldıkça 16, 32, 48 şeklinde artar.
  const [offset, setOffset] = useState<number>(0);
  // Kullanıcı en alta geldiğinde birden fazla istek atıp uygulamanın donmasını ve limit sorunu yaşanmasını engeller yani kilid mekanizması sağlar.
  const [isFetchingMore, setIsFetchingMore] = useState<boolean>(false);
  // Sunucuda daha fazla albüm kalıp kalmadığını kontrol eder. Gelen albüm sayısı 16'dan azsa veya boşsa false olur ve gereksiz istek atılmasını durdurur.
  const [hasMore, setHasMore] = useState<boolean>(true);

  const navigation = useNavigation();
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
      const data = await getExploreAlbums("tag:rock", PAGE_LIMIT, 0);
      const albums = Array.isArray(data) ? data : data?.releases || [];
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
      const data = await getExploreAlbums("tag:rock", PAGE_LIMIT, nextOffset);
      const newAlbums = Array.isArray(data) ? data : data?.releases || [];

      if (newAlbums.length === 0) {
        setHasMore(false);
      } else {
        setExploreAlbums((prev) => [...prev, ...newAlbums]);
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
  const handleAlbumPress = async (album: any) => {
    const coverUrl = await getAlbumImage(album.id, album.title);
    const artistName = album["artist-credit"]?.[0]?.name || "Bilinmeyen Sanatçı";

    const newItem: UnifiedMusicItem = {
      id: album.id,
      name: album.title,
      type: "release",
      imageUrl: coverUrl || undefined,
      subtitle: `${artistName.toUpperCase()} • ${album.date ? album.date.substring(0, 4) : "ALBUM"}`,
    };

    await addRecentlyViewed(newItem);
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
            <AlbumGridItem
              id={item.id}
              title={item.title}
              artistName={item["artist-credit"]?.[0]?.name || "Sanatçı"}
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
  gridItem: {
    // Genişlik dinamik olarak inline aktarılıyor
  },
  imageContainer: {
    backgroundColor: "#252B3B",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 8,
  },
  albumTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 2,
  },
  subtitle: {
    color: "#8E9BAE",
    fontSize: 12,
  },
  footerLoader: {
    paddingVertical: 16,
    alignItems: "center",
  },
});