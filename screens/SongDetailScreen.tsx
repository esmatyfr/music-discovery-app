import React, { useCallback, useEffect, useState } from "react";
import {View,Text,StyleSheet,TouchableOpacity,ScrollView} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { useMusic } from "../storage/MusicContext";
import { getSongDetails, formatDuration } from "../api/client";
import { StateView } from "../components/StateView";
import { SquareImage } from "../components/SquareImage";
import { COLORS } from "../constants/theme";
import { UnifiedMusicItem } from "../storage";
import type { RootNavigation, RootStackParamList } from "../navigation/Navigator";

// getSongDetails fonksiyonunun döndürdüğü nesnenin tipini kendisinden çıkarıyoruz, ayrıca elle yazmaya gerek kalmıyor
type SongDetails = Awaited<ReturnType<typeof getSongDetails>>;

export const SongDetailScreen = () => {
  // Bir önceki ekrandan taşınan ID ve metinleri alıyoruz.
  const route = useRoute<RouteProp<RootStackParamList, "SongDetail">>();
  const navigation = useNavigation<RootNavigation>();
  const {songId,songTitle: initialTitle,imageUrl: initialImage} = route.params;

  // Global favori fonksiyonları
  const { isFav, toggleFav } = useMusic();

  const [songDetails, setSongDetails] = useState<SongDetails | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);
  
  //  Ekran mount edildiğinde veya songId değiştiğinde asenkron olarak tetiklenir
  const fetchSongData = useCallback(async () => {
    if (!songId) return;

    setIsLoading(true);
    setIsError(false);

    try {
      const data = await getSongDetails(songId);
      setSongDetails(data);
    } catch (error) {
      console.error("Şarkı detayları yüklenirken hata oluştu:", error);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }, [songId]);
  useEffect(() => {
    fetchSongData();
  }, [fetchSongData]);
  
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StateView type="loading" />
      </SafeAreaView>
    );
  }

  if (isError || !songDetails) {
    return (
      <SafeAreaView style={styles.container}>
        <StateView
          type="error"
          title="Şarkı Yüklenemedi"
          subtitle="Şarkı bilgileri getirilirken bir hata oluştu."
          onRetry={fetchSongData}
        />
      </SafeAreaView>
    );
  }
  const generatedCoverUrl = initialImage || songDetails.coverUrl || undefined;
  const currentTitle = songDetails.songTitle || initialTitle || "Bilinmeyen Şarkı";
  const currentArtist = songDetails.artistName;
  const isSongFavorited = isFav(songId);

  // Favoriler listesine aktarılacak nesne
  const songItem: UnifiedMusicItem = {
    id: songId,
    name: currentTitle,
    type: "recording",
    imageUrl: generatedCoverUrl,
    subtitle: currentArtist.toUpperCase(),
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* header */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.circleButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={styles.circleButtonText}>‹</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.circleButton}
            onPress={() => toggleFav(songItem)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.favHeart,
                isSongFavorited && styles.activeFavHeart,
              ]}
            >
              {isSongFavorited ? "❤️" : "🤍"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Hero Bölümü kapak görseli ve şarkı/sanatçı adı */}
        <View style={styles.heroSection}>
          <View style={styles.coverWrapper}>
            <SquareImage source={generatedCoverUrl} size={250} />
          </View>
          <Text style={styles.songTitle} numberOfLines={2}>
            {currentTitle}
          </Text>
          <Text style={styles.artistName}>
            {currentArtist}
          </Text>
        </View>

        {/* Detay Bilgileri */}
        <View style={styles.metadataSection}>
          {/* Albüm Bilgisi */}
          <View style={styles.metadataRow}>
            <Text style={styles.metadataLabel}>ALBUM</Text>
            <Text style={styles.metadataValue} numberOfLines={1}>
              {songDetails.albumTitle || "Single / Bilinmeyen Albüm"}
            </Text>
          </View>

          {/* Süre Bilgisi */}
          <View style={styles.metadataRow}>
            <Text style={styles.metadataLabel}>DURATION</Text>
            <Text style={styles.metadataValue}>
              {formatDuration(songDetails.durationMs)}
            </Text>
          </View>

          {/* Çıkış Tarihi */}
          <View style={styles.metadataRow}>
            <Text style={styles.metadataLabel}>RELEASED</Text>
            <Text style={styles.metadataValue}>
              {songDetails.releaseDate || "Bilinmiyor"}
            </Text>
          </View>

          {/* Tür Bilgisi */}
          <View style={styles.metadataRow}>
            <Text style={styles.metadataLabel}>GENRE</Text>
            <Text style={styles.metadataValue} numberOfLines={1}>
              {songDetails.genre || "Genel / Alternatif"}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background || "#0D111A",
  },
  scrollContent: {
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    marginBottom: 16,
  },
  circleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.05)",
  },
  circleButtonText: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "300",
    lineHeight: 30,
    marginLeft: -2,
  },
  favHeart: {
    color: "#8A92A6",
    fontSize: 20,
  },
  activeFavHeart: {
    color: "#FF4D67",
  },
  heroSection: {
    alignItems: "center",
    marginTop: 6,
    marginBottom: 30,
  },
  coverWrapper: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 18,
    elevation: 12,
    marginBottom: 24,
  },
  songTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: -0.5,
    marginBottom: 8,
    paddingHorizontal: 10,
  },
  artistName: {
    color: "#E5A93C", 
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  metadataSection: {
    marginBottom: 20,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.06)",
  },
  metadataRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.06)",
  },
  metadataLabel: {
    color: "#5E6573",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  metadataValue: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    maxWidth: "65%",
    textAlign: "right",
  },
});