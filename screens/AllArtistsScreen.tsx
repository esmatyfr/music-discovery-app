import React, { useEffect, useState } from "react";
import {View,Text,StyleSheet,TouchableOpacity,FlatList,useWindowDimensions,ActivityIndicator} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RoundImage } from "../components/RoundImage";
import { StateView } from "../components/StateView";
import { getExploreArtists, getArtistImage } from "../api/client";
import { addRecentlyViewed, UnifiedMusicItem } from "../storage";
import { COLORS } from "../constants/theme";
import { useNavigation } from "@react-navigation/native";

interface ArtistListItemProps {
  name: string;
  country?: string;
  type?: string;
  height: number;
  onPress?: () => void;
}

export const ArtistListItem = ({name,country = "GLOBAL",type = "GROUP",height,onPress,}: ArtistListItemProps) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    getArtistImage(name).then((url) => {
      if (isMounted && url) setImageUrl(url);
    });
    return () => {
      isMounted = false;
    };
  }, [name]);

  const imageSize = height * 0.65;

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[styles.itemContainer, { height }]}
      onPress={onPress}
    >
      <View style={[styles.imageContainer, { width: imageSize, height: imageSize }]}>
        <RoundImage
          source={imageUrl || undefined}
          size={imageSize}
        />
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.artistName} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {country.toUpperCase()} • {type.toUpperCase()}
        </Text>
      </View>

      <View style={styles.arrowContainer}>
        <Text style={styles.arrow}>›</Text>
      </View>
    </TouchableOpacity>
  );
};

export const AllArtistsScreen = () => {
  const [exploreArtists, setExploreArtists] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);
  const [offset, setOffset] = useState<number>(0);
  const [isFetchingMore, setIsFetchingMore] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const navigation = useNavigation<any>();
  const PAGE_LIMIT = 15; 

  const { height } = useWindowDimensions();
  const itemHeight = height * 0.12;

  const fetchArtists = async () => {
    setIsLoading(true);
    setIsError(false);
    setOffset(0);
    setHasMore(true);

    try {
      const data = await getExploreArtists("tag:rock", PAGE_LIMIT, 0);
      const artists = Array.isArray(data) ? data : data?.artists || [];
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
      const data = await getExploreArtists("tag:rock", PAGE_LIMIT, nextOffset);
      const newArtists = Array.isArray(data) ? data : data?.artists || [];

      if (newArtists.length === 0) {
        setHasMore(false);
      } else {
        setExploreArtists((prev) => [...prev, ...newArtists]); 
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

  const handleArtistPress = async (artist: any) => {
    const realImageUrl = await getArtistImage(artist.name);

    const newItem: UnifiedMusicItem = {
      id: artist.id,
      name: artist.name,
      type: "artist",
      imageUrl: realImageUrl || undefined,
      subtitle: artist.tags?.[0]?.name?.toUpperCase() || "ARTIST",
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
              type={item["type"] || item.tags?.[0]?.name || "GROUP"}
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
  itemContainer: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  imageContainer: {
    overflow: "hidden",
  },
  infoContainer: {
    flex: 1,
    marginLeft: 16,
    justifyContent: "center",
  },
  artistName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  subtitle: {
    color: "#6E7687",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  arrowContainer: {
    paddingLeft: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  arrow: {
    color: "#6E7687",
    fontSize: 26,
    fontWeight: "300",
  },
  // DÜZENLEME: Sadece sayfalama spinner'ının dikey boşluğu eklendi
  footerLoader: {
    paddingVertical: 16,
    alignItems: "center",
  },
});