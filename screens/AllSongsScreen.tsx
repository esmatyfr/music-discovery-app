import React, { useEffect, useState } from "react";
import {View,Text,StyleSheet,TouchableOpacity,FlatList,ActivityIndicator} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SongCard } from "../components/SongCard";
import { StateView } from "../components/StateView";
import { getExploreSongs } from "../api/client";
import { UnifiedMusicItem } from "../storage";
import { useMusic } from "../storage/MusicContext";
import { COLORS } from "../constants/theme";
import { useNavigation } from "@react-navigation/native";

export const AllSongsScreen = () => {
  const { addToRecent, isFav, toggleFav } = useMusic();

  const [songs, setSongs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);

  const [offset, setOffset] = useState<number>(0);
  const [isFetchingMore, setIsFetchingMore] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const navigation = useNavigation<any>();
  const PAGE_LIMIT = 15;

  const fetchSongs = async () => {
    setIsLoading(true);
    setIsError(false);
    setOffset(0);
    setHasMore(true);

    try {
      const data = await getExploreSongs("tag:rock", PAGE_LIMIT, 0);
      const songList = Array.isArray(data) ? data : data?.recordings || [];
      setSongs(songList);
      if (songList.length < PAGE_LIMIT) {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Şarkı çekme hatası:", error);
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
      const data = await getExploreSongs("tag:rock", PAGE_LIMIT, nextOffset);
      const newSongs = Array.isArray(data) ? data : data?.recordings || [];

      if (newSongs.length === 0) {
        setHasMore(false);
      } else {
        setSongs((prev) => {
          const existingIds = new Set(prev.map((s) => s.id));
          const uniqueNewSongs = newSongs.filter((s: any) => !existingIds.has(s.id));
          return [...prev, ...uniqueNewSongs];
        });

        setOffset(nextOffset);
        if (newSongs.length < PAGE_LIMIT) {
          setHasMore(false);
        }
      }
    } catch (error) {
      console.error("Daha fazla şarkı çekerken hata:", error);
    } finally {
      setIsFetchingMore(false);
    }
  };

  useEffect(() => {
    fetchSongs();
  }, []);

  const handleSongPress = async (song: any) => {
    const releaseId = song.releases?.[0]?.id;
    const artistName = song["artist-credit"]?.[0]?.name || "Bilinmeyen Sanatçı";
    const albumName = song.releases?.[0]?.title || "SINGLE";
    const coverUrl = releaseId
      ? `https://coverartarchive.org/release/${releaseId}/front-250`
      : undefined;

    const newItem: UnifiedMusicItem = {
      id: song.id,
      name: song.title,
      type: "recording",
      imageUrl: coverUrl,
      subtitle: `${artistName.toUpperCase()} • ${albumName.toUpperCase()}`,
    };

    await addToRecent(newItem);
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
        <Text style={styles.headerTitle}>Tüm Şarkılar</Text>
      </View>

      {isLoading ? (
        <StateView type="loading" />
      ) : isError ? (
        <StateView
          type="error"
          title="Şarkılar Yüklenemedi"
          subtitle="Veri getirilirken bir hata oluştu."
          onRetry={fetchSongs}
        />
      ) : songs.length === 0 ? (
        <StateView
          type="empty"
          title="Şarkı Bulunamadı"
          subtitle="Şu anda görüntülenecek şarkı yok."
        />
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          renderItem={({ item, index }) => {
            const releaseId = item.releases?.[0]?.id;
            const artistName =
              item["artist-credit"]?.[0]?.name ||
              item["artist-credit"]?.[0]?.artist?.name ||
              "Sanatçı";
            const albumName = item.releases?.[0]?.title || "SINGLE";
            const coverUrl = releaseId
              ? `https://coverartarchive.org/release/${releaseId}/front-250`
              : undefined;

            const songItem: UnifiedMusicItem = {
              id: item.id,
              name: item.title,
              type: "recording",
              imageUrl: coverUrl,
              subtitle: `${artistName.toUpperCase()} • ${albumName.toUpperCase()}`,
            };

            return (
              <SongCard
                id={item.id}
                index={index}
                title={item.title}
                artistName={artistName}
                releaseId={releaseId}
                durationMs={item.length}
                isFavorite={isFav(item.id)}
                onPress={() => handleSongPress(item)}
                onFavoritePress={() => toggleFav(songItem)}
              />
            );
          }}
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
  footerLoader: {
    paddingVertical: 16,
    alignItems: "center",
  },
});