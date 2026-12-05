import React, { useCallback, useEffect, useState } from "react";
import {View,Text,StyleSheet,TouchableOpacity,ScrollView} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";

import { useMusic } from "../storage/MusicContext";
import { getAlbumDetails, formatDuration, getCoverUrl } from "../api/client";
import { StateView } from "../components/StateView";
import { SquareImage } from "../components/SquareImage";
import { COLORS } from "../constants/theme";
import { UnifiedMusicItem } from "../storage";
import { MBReleaseDetail, AlbumTrack } from "../api/types";
import type { RootNavigation, RootStackParamList } from "../navigation/Navigator";

export const AlbumDetailScreen = () => {
  const route = useRoute<RouteProp<RootStackParamList, "AlbumDetail">>();
  const navigation = useNavigation<RootNavigation>();
  const { albumId, albumTitle, imageUrl } = route.params;

  const { isFav, toggleFav, openDetail } = useMusic();

  const [albumData, setAlbumData] = useState<MBReleaseDetail | null>(null);
  const [tracks, setTracks] = useState<AlbumTrack[]>([]);
  const [artistName, setArtistName] = useState<string>("");
  const [releaseYear, setReleaseYear] = useState<string>("");
  const [totalDurationMs, setTotalDurationMs] = useState<number>(0);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);
  const [showAllTracks, setShowAllTracks] = useState<boolean>(false);

  const fetchAlbumData = useCallback(async () => {
    if (!albumId) return;

    setIsLoading(true);
    setIsError(false);

    try {
      const data = await getAlbumDetails(albumId);
      setAlbumData(data.album);
      setTracks(data.tracks || []);
      setArtistName(data.artistName);
      setReleaseYear(data.releaseYear);
      setTotalDurationMs(data.totalDurationMs);
    } catch (error) {
      console.error("Albüm detayları çekilemedi:", error);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }, [albumId]);

  useEffect(() => {
    fetchAlbumData();
  }, [fetchAlbumData]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StateView type="loading" />
      </SafeAreaView>
    );
  }

  if (isError || !albumData) {
    return (
      <SafeAreaView style={styles.container}>
        <StateView
          type="error"
          title="Albüm Yüklenemedi"
          subtitle="Bilgiler getirilirken bir hata oluştu."
          onRetry={fetchAlbumData}
        />
      </SafeAreaView>
    );
  }

  const coverUrl =
    imageUrl ||
    (getCoverUrl(albumId));

  const displayedTracks = showAllTracks ? tracks : tracks.slice(0, 7);

  const currentAlbumItem: UnifiedMusicItem = {
    id: albumId,
    name: albumData?.title || albumTitle,
    type: "release",
    imageUrl: coverUrl,
    subtitle: (artistName || "ALBÜM").toUpperCase(),
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Üst Bar */}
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
            onPress={() => toggleFav(currentAlbumItem)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.favHeart,
                isFav(albumId) && styles.activeFavHeart,
              ]}
            >
              {isFav(albumId) ? "❤️" : "🤍"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Albüm Hero Alanı */}
        <View style={styles.heroSection}>
          <View style={styles.coverWrapper}>
            <SquareImage source={coverUrl} size={230} />
          </View>

          <Text style={styles.albumTitle} numberOfLines={2}>
            {albumData?.title || albumTitle}
          </Text>

          <Text style={styles.artistName}>
            {artistName || "Bilinmeyen Sanatçı"}
          </Text>

          <Text style={styles.metadataText}>
            {`${releaseYear || "YIL BİLİNMİYOR"}   •   ${tracks.length} ŞARKI${
              totalDurationMs > 0
                ? `   •   ${formatDuration(totalDurationMs)}`
                : ""
            }`}
          </Text>
        </View>

        {/* Şarkı Listesi */}
        {tracks.length > 0 && (
          <View style={styles.tracksSection}>
            <Text style={styles.sectionTitle}>ŞARKI LİSTESİ</Text>

            <View style={styles.trackList}>
              {displayedTracks.map((track, index) => {
                const songItem: UnifiedMusicItem = {
                  id: track.id,
                  name: track.title || "İsimsiz Şarkı",
                  type: "recording",
                  imageUrl: coverUrl,
                  subtitle: (artistName || "ŞARKI").toUpperCase(),
                };

                return (
                  <TouchableOpacity
                    key={track.id || index.toString()}
                    style={styles.trackRow}
                    activeOpacity={0.6}
                    onPress={() => openDetail(songItem, navigation)}
                  >
                    {/* Sıra Numarası */}
                    <Text style={styles.trackNumber}>
                      {index + 1 < 10 ? `0${index + 1}` : index + 1}
                    </Text>

                    {/* Şarkı Başlığı */}
                    <Text style={styles.trackTitle} numberOfLines={1}>
                      {track.title}
                    </Text>

                    {/* Sağ Taraf: Süre & Kalp Butonu */}
                    <View style={styles.trackRight}>
                      <Text style={styles.trackDuration}>
                        {formatDuration(track.length)}
                      </Text>

                      <TouchableOpacity
                        style={styles.trackFavButton}
                        onPress={() => toggleFav(songItem)}
                        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                      >
                        <Text
                          style={[
                            styles.trackHeart,
                            isFav(track.id) && styles.activeTrackHeart,
                          ]}
                        >
                          {isFav(track.id) ? "❤️" : "🤍"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 7'den Fazlaysa 'Daha Fazla Göster' Butonu */}
            {tracks.length > 7 && (
              <TouchableOpacity
                style={styles.moreButton}
                onPress={() => setShowAllTracks(!showAllTracks)}
                activeOpacity={0.7}
              >
                <Text style={styles.moreButtonText}>
                  {showAllTracks ? "Daha Az Göster" : "Daha Fazla Göster"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 10,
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
    color: COLORS.text,
    fontSize: 28,
    fontWeight: "300",
    lineHeight: 30,
    marginLeft: -2,
  },
  favHeart: {
    color: COLORS.textSecondary,
    fontSize: 20,
  },
  activeFavHeart: {
    color: COLORS.favorite,
  },
  heroSection: {
    alignItems: "center",
    paddingHorizontal: 24,
    marginTop: 10,
    marginBottom: 28,
  },
  coverWrapper: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 10,
    marginBottom: 20,
  },
  albumTitle: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  artistName: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 10,
  },
  metadataText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  tracksSection: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  trackList: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.05)",
  },
  trackRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.05)",
  },
  trackNumber: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "600",
    width: 32,
  },
  trackTitle: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "600",
    paddingRight: 12,
  },
  trackRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  trackDuration: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
  trackFavButton: {
    padding: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  trackHeart: {
    color: COLORS.textSecondary,
    fontSize: 18,
  },
  activeTrackHeart: {
    color: COLORS.favorite,
  },
  moreButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    marginTop: 16,
    backgroundColor: "rgba(255, 255, 255, 0.04)",
    borderRadius: 12,
  },
  moreButtonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});