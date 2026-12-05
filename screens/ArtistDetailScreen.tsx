import React, { useCallback, useEffect, useState } from "react";
import {View,Text,StyleSheet,TouchableOpacity,ScrollView,} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import LinearGradient from "react-native-linear-gradient";
import { useMusic } from "../storage/MusicContext";
import { getFullArtistData, formatDuration, getCoverUrl, formatArtistType } from "../api/client";
import { StateView } from "../components/StateView";
import { SquareImage } from "../components/SquareImage";
import { RoundImage } from "../components/RoundImage";
import { COLORS } from "../constants/theme";
import { UnifiedMusicItem } from "../storage";
import { MBArtistDetail, MBRelease, MBRecording } from "../api/types";
import type { RootNavigation, RootStackParamList } from "../navigation/Navigator";

export const ArtistDetailScreen = () => {
  const route = useRoute<RouteProp<RootStackParamList, "ArtistDetail">>();
  const navigation = useNavigation<RootNavigation>();
  const { artistId, artistName, imageUrl } = route.params;
  
  const { isFav, toggleFav, openDetail } = useMusic();
  const [artistData, setArtistData] = useState<MBArtistDetail | null>(null);
  const [albums, setAlbums] = useState<MBRelease[]>([]);
  const [songs, setSongs] = useState<MBRecording[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);

  const [showAllAlbums, setShowAllAlbums] = useState<boolean>(false);
  const [showAllSongs, setShowAllSongs] = useState<boolean>(false);

  const fetchArtistDetails = useCallback(async () => {
    if (!artistId) return;
    setIsLoading(true);
    setIsError(false);
    try {
      const data = await getFullArtistData(artistId);
      setArtistData(data.artist);
      setAlbums(data.albums || []);

      const validSongs = (data.songs || []).filter(
        (song) =>
          song.title &&
          !song.title.toLowerCase().includes("interview") &&
          !song.title.toLowerCase().includes("announcement")
      );
      setSongs(validSongs.length > 0 ? validSongs : data.songs || []);
    } catch (error) {
      console.error("Sanatçı verisi çekilemedi:", error);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }, [artistId]);

  useEffect(() => {
    fetchArtistDetails();
  }, [fetchArtistDetails]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StateView type="loading" />
      </SafeAreaView>
    );
  }

  if (isError || !artistData) {
    return (
      <SafeAreaView style={styles.container}>
        <StateView
          type="error"
          title="Sanatçı Detayı Yüklenemedi"
          subtitle="Bilgiler getirilirken bir hata oluştu."
          onRetry={fetchArtistDetails}
        />
      </SafeAreaView>
    );
  }

  const displayedAlbums = showAllAlbums ? albums : albums.slice(0, 4);
  const displayedSongs = showAllSongs ? songs : songs.slice(0, 5);

  const beginYear = artistData?.["life-span"]?.begin?.substring(0, 4) || "";
  const endYear = artistData?.["life-span"]?.ended
    ? artistData["life-span"].end?.substring(0, 4) || ""
    : "GÜNÜMÜZ";
  const activeYears = beginYear ? `${beginYear}-${endYear}` : "GÜNÜMÜZ";

  // Sanatçının kendi favori nesnesi
  const currentArtistItem: UnifiedMusicItem = {
    id: artistId,
    name: artistName || artistData?.name,
    type: "artist",
    imageUrl,
    subtitle: "SANATÇI",
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header bölümü */}
        <View style={styles.heroContainer}>
          <LinearGradient
            colors={["#2A1D34", "#15161E", COLORS.background]}
            style={StyleSheet.absoluteFill}
          />

          {/* Üst Bar*/}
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
              onPress={() => toggleFav(currentArtistItem)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.favHeart,
                  isFav(artistId) && styles.activeFavHeart,
                ]}
              >
                {isFav(artistId) ? "❤️" : "🤍"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Sanatçı Avatarı ve Metadata */}
          <View style={styles.heroContent}>
            {imageUrl && (
              <View style={styles.avatarWrapper}>
                <RoundImage source={imageUrl} size={110} />
              </View>
            )}

            <View style={styles.infoWrapper}>
              <Text style={styles.artistBadge}>SANATÇI</Text>
              <Text style={styles.artistName} numberOfLines={2}>
                {artistData?.name || artistName}
              </Text>

              <Text style={styles.metadataText}>
                {[artistData.country, formatArtistType(artistData.type), activeYears].filter(Boolean).join("  •  ")}
              </Text>

              {artistData?.tags && artistData.tags.length > 0 && (
                <View style={styles.tagsRow}>
                  {artistData.tags.slice(0, 4).map((tag, index) => (
                    <View key={index} style={styles.tagChip}>
                      <Text style={styles.tagChipText}>{tag.name}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Albümler Bölümü 2'li */}
        {albums.length > 0 && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Albümler</Text>
              <Text style={styles.sectionCount}>{albums.length} TANE</Text>
            </View>

            <View style={styles.albumGrid}>
              {displayedAlbums.map((album) => {
                const coverUrl = getCoverUrl(album.id);
                const year = album.date ? album.date.substring(0, 4) : "";

                return (
                  <TouchableOpacity
                    key={album.id}
                    style={styles.albumCard}
                    activeOpacity={0.7}
                    onPress={() =>
                      openDetail(
                        {
                          id: album.id,
                          name: album.title,
                          type: "release",
                          imageUrl: coverUrl,
                          subtitle: (
                            artistData?.name || artistName
                          ).toUpperCase(),
                        },
                        navigation
                      )
                    }
                  >
                    <SquareImage source={coverUrl} size={155} />
                    <Text style={styles.albumTitle} numberOfLines={1}>
                      {album.title}
                    </Text>
                    {year ? <Text style={styles.albumYear}>{year}</Text> : null}
                  </TouchableOpacity>
                );
              })}
            </View>

            {albums.length > 4 && (
              <TouchableOpacity
                style={styles.moreButton}
                onPress={() => setShowAllAlbums(!showAllAlbums)}
                activeOpacity={0.7}
              >
                <Text style={styles.moreButtonText}>
                  {showAllAlbums ? "Daha Az Göster" : "Daha Fazla Göster"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Şarkılar Bölümü */}
        {songs.length > 0 && (
          <View style={[styles.sectionContainer, styles.lastSection]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>ŞARKILAR</Text>
              <Text style={styles.sectionCount}>{songs.length} TANE</Text>
            </View>

            <View style={styles.trackList}>
              {displayedSongs.map((song, index) => {
                const releaseId = song.releases?.[0]?.id;
                const currentArtistName =
                  artistData?.name || artistName || "Sanatçı";
                const coverUrl = getCoverUrl(releaseId);

                const songItem: UnifiedMusicItem = {
                  id: song.id,
                  name: song.title,
                  type: "recording",
                  imageUrl: coverUrl,
                  subtitle: currentArtistName.toUpperCase(),
                };

                return (
                  <TouchableOpacity
                    key={song.id || index.toString()}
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
                      {song.title}
                    </Text>

                    {/* Sağ Bölüm Şarkı Süresi & Kalp Butonu */}
                    <View style={styles.trackRight}>
                      <Text style={styles.trackDuration}>
                        {formatDuration(song.length)}
                      </Text>

                      <TouchableOpacity
                        style={styles.trackFavButton}
                        onPress={() => toggleFav(songItem)}
                        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                      >
                        <Text
                          style={[
                            styles.trackHeart,
                            isFav(song.id) && styles.activeTrackHeart,
                          ]}
                        >
                          {isFav(song.id) ? "♥" : "♡"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {songs.length > 5 && (
              <TouchableOpacity
                style={styles.moreButton}
                onPress={() => setShowAllSongs(!showAllSongs)}
                activeOpacity={0.7}
              >
                <Text style={styles.moreButtonText}>
                  {showAllSongs ? "Daha Az Göster" : "Daha Fazla Göster"}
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
  heroContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
    minHeight: 320,
    justifyContent: "space-between",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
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
  heroContent: {
    gap: 16,
  },
  avatarWrapper: {
    alignSelf: "flex-start",
  },
  infoWrapper: {
    marginTop: "auto",
  },
  artistBadge: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 6,
  },
  artistName: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  metadataText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 14,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagChip: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.04)",
  },
  tagChipText: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "600",
  },
  sectionContainer: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  lastSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  sectionCount: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  albumGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  albumCard: {
    width: "47%",
    alignItems: "center",
    marginBottom: 16,
  },
  albumTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
    marginBottom: 2,
    textAlign: "center",
  },
  albumYear: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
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
    paddingVertical: 12,
    marginTop: 12,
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