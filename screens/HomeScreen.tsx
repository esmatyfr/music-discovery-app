import React, { useEffect, useState } from "react";
import {StyleSheet,Text,View,ScrollView,FlatList,TouchableOpacity} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { SquareImage } from "../components/SquareImage";
import { RoundImage } from "../components/RoundImage";
import { ArtistCard } from "../components/ArtistCard";
import { AlbumCard } from "../components/AlbumCard";
import { SongCard } from "../components/SongCard";
import { StateView } from "../components/StateView";
import { COLORS, SPACING } from "../constants/theme";
import { useMusic } from "../storage/MusicContext";
import { getExploreArtists,getArtistImage,getExploreAlbums,getExploreSongs} from "../api/client";
import { UnifiedMusicItem } from "../storage";
import { saveHomeCache, getHomeCache } from "../storage/index";

export const HomeScreen = () => {
  const { recentlyViewed, clearRecent, isFav, toggleFav, openDetail } = useMusic();
  const navigation = useNavigation<any>();

  const [exploreArtists, setExploreArtists] = useState<any[]>([]);
  const [exploreAlbums, setExploreAlbums] = useState<any[]>([]);
  const [exploreSongs, setExploreSongs] = useState<any[]>([]);

  const [isArtistsLoading, setIsArtistsLoading] = useState(false);
  const [isArtistsError, setIsArtistsError] = useState(false);

  const [isAlbumsLoading, setIsAlbumsLoading] = useState(false);
  const [isAlbumsError, setIsAlbumsError] = useState(false);

  const [isSongsLoading, setIsSongsLoading] = useState(false);
  const [isSongsError, setIsSongsError] = useState(false);

  // SANATÇILARI ÇEK VE BAŞARILIYSA DEPOYA YAZ
  const fetchOnlyArtists = async () => {
    setIsArtistsLoading(true);
    setIsArtistsError(false);
    try {
      const data = await getExploreArtists("tag:rock", 5, 0);
      const artists = Array.isArray(data) ? data : data?.artists || [];
      if (artists.length > 0) {
        setExploreArtists(artists);
        await saveHomeCache({ artists });
      }
    } catch (error) {
      console.error("Sanatçı yenileme hatası:", error);
      setIsArtistsError(true);
    } finally {
      setIsArtistsLoading(false);
    }
  };

  // ALBÜMLERİ ÇEK VE BAŞARILIYSA DEPOYA YAZ
  const fetchOnlyAlbums = async () => {
    setIsAlbumsLoading(true);
    setIsAlbumsError(false);
    try {
      const data = await getExploreAlbums("tag:rock", 5, 0);
      const albums = Array.isArray(data) ? data : data?.releases || [];
      if (albums.length > 0) {
        setExploreAlbums(albums);
        await saveHomeCache({ albums });
      }
    } catch (error) {
      console.error("Albüm yenileme hatası:", error);
      setIsAlbumsError(true);
    } finally {
      setIsAlbumsLoading(false);
    }
  };

  // ŞARKILARI ÇEK VE BAŞARILIYSA DEPOYA YAZ
  const fetchOnlySongs = async () => {
    setIsSongsLoading(true);
    setIsSongsError(false);
    try {
      const data = await getExploreSongs("tag:rock", 5, 0);
      const songs = Array.isArray(data) ? data : data?.recordings || [];
      if (songs.length > 0) {
        setExploreSongs(songs);
        await saveHomeCache({ songs });
      }
    } catch (error) {
      console.error("Şarkı yenileme hatası:", error);
      setIsSongsError(true);
    } finally {
      setIsSongsLoading(false);
    }
  };

  // Önce depodan oku anında ekrana bas ardından arka planda API'ye çık
  const fetchAllHomeData = async () => {
    try {
      const cached = await getHomeCache();
      if (cached?.artists && cached.artists.length > 0) {
        setExploreArtists(cached.artists);
      }
      if (cached?.albums && cached.albums.length > 0) {
        setExploreAlbums(cached.albums);
      }
      if (cached?.songs && cached.songs.length > 0) {
        setExploreSongs(cached.songs);
      }
    } catch (err) {
      console.warn("Önbellek okuma hatası:", err);
    }

    await fetchOnlyArtists();
    await fetchOnlyAlbums();
    await fetchOnlySongs();
  };

  useEffect(() => {
    fetchAllHomeData();
  }, []);

  // Son görüntülenenler
  const renderRecentlyViewed = () => {
    const hasItems = recentlyViewed && recentlyViewed.length > 0;
    return (
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Son Görüntülenen</Text>
          {hasItems && (
            <TouchableOpacity onPress={clearRecent}>
              <Text
                style={[styles.clearText, { color: COLORS.error || "#FF4D67" }]}
              >
                TEMİZLE
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {hasItems ? (
          <ScrollView
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {recentlyViewed.map((item: UnifiedMusicItem) => (
              <TouchableOpacity
                key={item.id}
                style={styles.RecentlyCards}
                activeOpacity={0.7}
                onPress={() => openDetail(item, navigation)}
              >
                {item.type === "artist" ? (
                  <RoundImage source={item.imageUrl || ""} size={130} />
                ) : (
                  <SquareImage source={item.imageUrl || ""} size={130} />
                )}
                <Text style={styles.RecentlyText} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.artistLabel}>
                  {item.subtitle || item.type?.toUpperCase() || "ARTIST"}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <StateView
            type="empty"
            title="Görüntülenen Yok"
            subtitle="Keşfettiğiniz sanatçılar veya albümler burada görünecek."
          />
        )}
      </View>
    );
  };
  // Başlık
  const renderSearchSection = () => {
    return (
      <View style={styles.randerSearchView}>
        <Text style={styles.HeaderText}>KEŞFET</Text>
        <Text style={styles.secondaryText}>
          Yeni favori şarkılarınızı bulun.
        </Text>
      </View>
    );
  };

  // Sanatçılar
  const renderArtistsSection = () => {
    return (
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popüler Sanatçılar</Text>
          <TouchableOpacity onPress={() => navigation.navigate("AllArtists")}>
            <Text style={styles.clearText}>TÜMÜNÜ GÖR</Text>
          </TouchableOpacity>
        </View>

        {isArtistsLoading && exploreArtists.length === 0 ? (
          <StateView type="loading" />
        ) : isArtistsError && exploreArtists.length === 0 ? (
          <StateView
            type="error"
            title="Sanatçılar Yüklenemedi"
            subtitle="Veri getirilirken bir hata oluştu."
            onRetry={fetchOnlyArtists}
          />
        ) : exploreArtists.length === 0 ? (
          <StateView
            type="empty"
            title="Sanatçı Bulunamadı"
            subtitle="Şu anda görüntülenecek sanatçı yok."
            onRetry={fetchOnlyArtists}
          />
        ) : (
          <FlatList
            data={exploreArtists}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item, index) => item.id || index.toString()}
            contentContainerStyle={styles.scrollContent}
            renderItem={({ item }) => (
              <ArtistCard
                name={item.name}
                genre={item.tags?.[0]?.name || "INDIE"}
                country={item.country || "GLOBAL"}
                width={115}
                onPress={async () => {
                  const imageUrl =
                    (await getArtistImage(item.name)) || undefined;
                  openDetail(
                    {
                      id: item.id,
                      name: item.name,
                      type: "artist",
                      imageUrl,
                      subtitle:
                        item.tags?.[0]?.name?.toUpperCase() || "ARTIST",
                    },
                    navigation
                  );
                }}
              />
            )}
          />
        )}
      </View>
    );
  };

  // Albümler 
  const renderAlbumsSection = () => {
    return (
      <View style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popüler Albümler</Text>
          <TouchableOpacity onPress={() => navigation.navigate("AllAlbums")}>
            <Text style={styles.clearText}>TÜMÜNÜ GÖR</Text>
          </TouchableOpacity>
        </View>

        {isAlbumsLoading && exploreAlbums.length === 0 ? (
          <StateView type="loading" />
        ) : isAlbumsError && exploreAlbums.length === 0 ? (
          <StateView
            type="error"
            title="Albümler Yüklenemedi"
            subtitle="Veri getirilirken bir hata oluştu."
            onRetry={fetchOnlyAlbums}
          />
        ) : exploreAlbums.length === 0 ? (
          <StateView
            type="empty"
            title="Albümler Bulunamadı"
            subtitle="Şu anda görüntülenecek albüm yok."
            onRetry={fetchOnlyAlbums}
          />
        ) : (
          <FlatList
            data={exploreAlbums}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item, index) => item.id || index.toString()}
            contentContainerStyle={styles.scrollContent}
            renderItem={({ item }) => {
              const artistName =
                item["artist-credit"]?.[0]?.name ||
                item["artist-credit"]?.[0]?.artist?.name ||
                "Sanatçı";

              return (
                <AlbumCard
                  id={item.id}
                  title={item.title}
                  artistName={artistName}
                  year={item.date ? item.date.substring(0, 4) : undefined}
                  size={140}
                  onPress={() =>
                    openDetail(
                      {
                        id: item.id,
                        name: item.title,
                        type: "release",
                        imageUrl: item.id
                          ? `https://coverartarchive.org/release/${item.id}/front-250`
                          : undefined,
                        subtitle: artistName.toUpperCase(),
                      },
                      navigation
                    )
                  }
                />
              );
            }}
          />
        )}
      </View>
    );
  };

  // Şarkılar
  const renderSongsSection = () => {
    return (
      <View style={[styles.sectionContainer, styles.lastSection]}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popüler Şarkılar</Text>
          <TouchableOpacity onPress={() => navigation.navigate("AllSongs")}>
            <Text style={styles.clearText}>TÜMÜNÜ GÖR</Text>
          </TouchableOpacity>
        </View>

        {isSongsLoading && exploreSongs.length === 0 ? (
          <StateView type="loading" />
        ) : isSongsError && exploreSongs.length === 0 ? (
          <StateView
            type="error"
            title="Şarkılar Yüklenemedi"
            subtitle="Veri getirilirken bir hata oluştu."
            onRetry={fetchOnlySongs}
          />
        ) : exploreSongs.length === 0 ? (
          <StateView
            type="empty"
            title="Şarkı Bulunamadı"
            subtitle="Şu anda görüntülenecek şarkı yok."
            onRetry={fetchOnlySongs}
          />
        ) : (
          <View style={styles.trackListContainer}>
            {exploreSongs.map((item, index) => {
              const releaseId = item.releases?.[0]?.id;
              const artistName =
                item["artist-credit"]?.[0]?.name ||
                item["artist-credit"]?.[0]?.artist?.name ||
                "Sanatçı";

              const songItem: UnifiedMusicItem = {
                id: item.id,
                name: item.title,
                type: "recording",
                imageUrl: releaseId
                  ? `https://coverartarchive.org/release/${releaseId}/front-250`
                  : undefined,
                subtitle: artistName.toUpperCase(),
              };

              return (
                <SongCard
                  key={item.id || index.toString()}
                  id={item.id}
                  index={index}
                  title={item.title}
                  artistName={artistName}
                  releaseId={releaseId}
                  durationMs={item.length}
                  onPress={() => openDetail(songItem, navigation)}
                  isFavorite={isFav(item.id)}
                  onFavoritePress={() => toggleFav(songItem)}
                />
              );
            })}
          </View>
        )}
      </View>
    );
  };

  return (
    <LinearGradient
      colors={[COLORS.secondary, COLORS.background]}
      style={styles.main}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.mainScrollContent}
      >
        {renderSearchSection()}
        {renderRecentlyViewed()}
        {renderArtistsSection()}
        {renderAlbumsSection()}
        {renderSongsSection()}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  mainScrollContent: {
    paddingBottom: 30,
  },
  randerSearchView: {
    paddingBottom: 15,
  },
  sectionContainer: {
    marginVertical: 14,
  },
  lastSection: {
    marginBottom: 40,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    marginBottom: 12,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "bold",
  },
  clearText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    gap: 15,
    alignItems: "flex-start",
  },
  HeaderText: {
    color: COLORS.text,
    fontSize: 35,
    fontWeight: "bold",
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.xs,
  },
  secondaryText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.xs,
  },
  RecentlyCards: {
    alignItems: "center",
    width: 130,
  },
  RecentlyText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
    marginTop: 8,
    textAlign: "center",
  },
  artistLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "400",
    letterSpacing: 1.5,
    marginTop: 2,
    textAlign: "center",
  },
  trackListContainer: {
    paddingHorizontal: SPACING.lg,
    gap: 10,
  },
});