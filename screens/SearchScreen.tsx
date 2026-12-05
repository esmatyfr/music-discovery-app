import React, { useState } from "react";
import {View,Text,StyleSheet,TouchableOpacity,ScrollView,Keyboard} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import Feather from "@react-native-vector-icons/feather";
import { useMusic } from "../storage/MusicContext";
import { searchAllMusic, formatDuration, getCoverUrl, getArtistName, formatArtistType } from "../api/client";
import { SearchBar } from "../components/SearchBar";
import { RoundImage } from "../components/RoundImage";
import { SquareImage } from "../components/SquareImage";
import { StateView } from "../components/StateView";
import { COLORS } from "../constants/theme";
import { MBArtist, MBRelease, MBRecording } from "../api/types";
import type { RootNavigation } from "../navigation/Navigator";

type FilterTab = "Tümü" | "Sanatçılar" | "Albümler" | "Şarkılar";

export const SearchScreen = () => {
  const navigation = useNavigation<RootNavigation>();
  const { openDetail } = useMusic();

  // yazılan metin
  const [query, setQuery] = useState<string>("");
  // Ekranda "Sonuç bulunamadı" derken son aranan kelimeyi göstermek için tutulur
  const [searchedQuery, setSearchedQuery] = useState<string>("");
  // Sonuçlar içinde sekme kısmı
  const [activeTab, setActiveTab] = useState<FilterTab>("Tümü");
  // artists / albums / songs: Arama sonucu dönerler
  const [artists, setArtists] = useState<MBArtist[]>([]);
  const [albums, setAlbums] = useState<MBRelease[]>([]);
  const [songs, setSongs] = useState<MBRecording[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isError, setIsError] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const handleSearch = async () => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    Keyboard.dismiss();
    setIsLoading(true);
    setIsError(false);
    setHasSearched(true);
    setSearchedQuery(trimmedQuery);

    try {
      const results = await searchAllMusic(trimmedQuery);
      setArtists(results.artists || []);
      setAlbums(results.albums || []);
      setSongs(results.songs || []);
    } catch (error) {
      console.error("Arama gerçekleştirilemedi:", error);
      // Eski sonuçlar ekranda kalmasın, hata ekranı gösterilsin
      setArtists([]);
      setAlbums([]);
      setSongs([]);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleArtistPress = (artist: MBArtist) => {
    openDetail({
        id: artist.id,
        name: artist.name,
        type: "artist",
        subtitle: "SANATÇI",
      },navigation
    );
  };

  const handleAlbumPress = (album: MBRelease) => {
    const coverUrl = getCoverUrl(album.id);
    const artistName =
      getArtistName(album["artist-credit"]);
    openDetail({
        id: album.id,
        name: album.title,
        type: "release",
        imageUrl: coverUrl,
        subtitle: artistName.toUpperCase(),
      },navigation
    );
  };

  const handleSongPress = (song: MBRecording) => {
    const releaseId = song.releases?.[0]?.id;
    const coverUrl = getCoverUrl(releaseId);
    const artistName =
      getArtistName(song["artist-credit"]);
    openDetail({
        id: song.id,
        name: song.title,
        type: "recording",
        imageUrl: coverUrl,
        subtitle: artistName.toUpperCase(),
      },navigation
    );
  };

  const totalResults = artists.length + albums.length + songs.length;

  return (
    <SafeAreaView style={styles.container}>
      {/* Üst Başlık ve Arama */}
      <View style={styles.headerArea}>
        <Text style={styles.screenTitle}>Ara</Text>

        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSearch={handleSearch}
          placeholder="Müzik veya sanatçı ara..."
        />
        {/* Arama yapıldıysa beliren Kategori Filtre Butonları */}
        {hasSearched && !isLoading && totalResults > 0 && (
          <View style={styles.tabContainer}>
            {(["Tümü", "Sanatçılar", "Albümler", "Şarkılar"] as FilterTab[]).map(
              (tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[
                    styles.tabButton,
                    activeTab === tab && styles.activeTabButton,
                  ]}
                  onPress={() => setActiveTab(tab)}
                  activeOpacity={0.7}>
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === tab && styles.activeTabText,
                    ]}>
                    {tab}
                  </Text>
                </TouchableOpacity>
              )
            )}
          </View>
        )}
      </View>
      {/* Henüz arama yapılmadıysa gösterilen */}
      {!hasSearched && (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Feather name="search" size={34} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>En sevdiğin müziği ara</Text>
          <Text style={styles.emptySubtitle}>
            Herhangi bir sanatçı, albüm veya şarkı ismini arayarak müzik dünyasını keşfetmeye başla.
          </Text>
        </View>
      )}
      {/* İstek atılırken gösterilen yüklenme durumu */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <StateView type="loading" />
        </View>
      )}
      {/* Arama isteği başarısız olduysa (internet yok vb.) */}
      {!isLoading && isError && (
        <View style={styles.emptyContainer}>
          <StateView
            type="error"
            title="Arama Yapılamadı"
            subtitle="Bağlantınızı kontrol edip tekrar deneyin."
            onRetry={handleSearch}
          />
        </View>
      )}
      {/* Arama yapıldı ama hiçbir sonuç bulunamadıysa */}
      {!isLoading && !isError && hasSearched && totalResults === 0 && (
        <View style={styles.emptyContainer}>
          <StateView
            type="empty"
            title="Sonuç Bulunamadı"
            subtitle={`"${searchedQuery}" aramasıyla eşleşen müzik bulunamadı.`}
          />
        </View>
      )}
      {/*  Sonuçların Listelenmesi */}
      {!isLoading && hasSearched && totalResults > 0 && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.resultsScroll}
        >
          {/* 1. SANATÇILAR */}
          {(activeTab === "Tümü" || activeTab === "Sanatçılar") &&
            artists.length > 0 && (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionHeading}>SANATÇILAR</Text>
                {artists.slice(0, activeTab === "Tümü" ? 3 : 15).map((artist) => (
                  <TouchableOpacity
                    key={artist.id}
                    style={styles.resultRow}
                    activeOpacity={0.7}
                    onPress={() => handleArtistPress(artist)}
                  >
                    <RoundImage size={48} />
                    <View style={styles.resultInfo}>
                      <Text style={styles.resultMainText} numberOfLines={1}>
                        {artist.name}
                      </Text>
                      <Text style={styles.resultSubText} numberOfLines={1}>
                        {/* Ülke bilgisi yoksa aradaki • işareti tek başına kalmasın diye filter(Boolean) */}
                        {[artist.country, formatArtistType(artist.type)].filter(Boolean).join("   •   ")}
                      </Text>
                    </View>
                    <Feather name="chevron-right" size={18} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          {/* 2. ALBÜMLER */}
          {(activeTab === "Tümü" || activeTab === "Albümler") &&
            albums.length > 0 && (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionHeading}>ALBÜMLER</Text>
                {albums.slice(0, activeTab === "Tümü" ? 3 : 15).map((album) => {
                  const coverUrl = getCoverUrl(album.id);
                  const artist =
                    getArtistName(album["artist-credit"]);
                  const year = album.date ? album.date.substring(0, 4) : "";

                  return (
                    <TouchableOpacity
                      key={album.id}
                      style={styles.resultRow}
                      activeOpacity={0.7}
                      onPress={() => handleAlbumPress(album)}
                    >
                      <SquareImage source={coverUrl} size={48} />

                      <View style={styles.resultInfo}>
                        <Text style={styles.resultMainText} numberOfLines={1}>
                          {album.title}
                        </Text>
                        <Text style={styles.resultSubText} numberOfLines={1}>
                          {`${artist}${year ? `   •   ${year}` : ""}`}
                        </Text>
                      </View>

                      <Feather name="chevron-right" size={18} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          {/* 3. ŞARKILAR */}
          {(activeTab === "Tümü" || activeTab === "Şarkılar") &&
            songs.length > 0 && (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionHeading}>ŞARKILAR</Text>
                {songs.slice(0, activeTab === "Tümü" ? 5 : 20).map((song) => {
                  const releaseId = song.releases?.[0]?.id;
                  const coverUrl = getCoverUrl(releaseId);
                  const artist =
                    getArtistName(song["artist-credit"]);

                  return (
                    <TouchableOpacity
                      key={song.id}
                      style={styles.resultRow}
                      activeOpacity={0.7}
                      onPress={() => handleSongPress(song)}
                    >
                      <SquareImage source={coverUrl} size={48} />

                      <View style={styles.resultInfo}>
                        <Text style={styles.resultMainText} numberOfLines={1}>
                          {song.title}
                        </Text>
                        <Text style={styles.resultSubText} numberOfLines={1}>
                          {artist}
                        </Text>
                      </View>
                      <Text style={styles.durationText}>
                        {formatDuration(song.length)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerArea: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
  },
  screenTitle: {
    fontSize: 32,
    fontWeight: "900",
    color: COLORS.text,
    letterSpacing: -0.5,
    marginBottom: 14,
  },
  tabContainer: {
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    alignItems: "center",
    justifyContent: "center",
  },
  activeTabButton: {
    backgroundColor: "rgba(255, 255, 255, 0.16)",
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  activeTabText: {
    color: COLORS.text,
    fontWeight: "700",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    marginTop: -40,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(242, 176, 46, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  emptySubtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  resultsScroll: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  sectionBlock: {
    marginTop: 18,
  },
  sectionHeading: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.04)",
  },
  resultInfo: {
    flex: 1,
    marginLeft: 14,
    marginRight: 10,
  },
  resultMainText: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  resultSubText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "500",
  },
  durationText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "500",
  },
});