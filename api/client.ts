const BASE_URL = "https://musicbrainz.org/ws/2/";
// const BASE_URL = 'https://gecersiz-link-offline-test.org/ws/2/';

const USER_AGENT = {
  "User-Agent": "MusicDiscoveryApp/1.0.0 (https://github.com/myaccount/music-discovery)",
  "Accept": "application/json",
};

let requestQueue: Promise<void> = Promise.resolve();

const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(() => resolve(), ms));

const safeMusicBrainzFetch = (url: string): Promise<Response> => {
  return new Promise((resolve, reject) => {
    requestQueue = requestQueue
      .then(() => delay(1100))
      .then(async () => {
        try {
          const res = await fetch(url, { headers: USER_AGENT });
          resolve(res);
        } catch (err) {
          reject(err);
        }
      });
  });
};

// Sanatçılar 
export const getExploreArtists = async (
  query: string = "tag:rock",
  limit: number = 5,
  offset: number = 0
) => {
  try {
    const safeQuery = query.includes(":") ? query : encodeURIComponent(query);
    const url = `${BASE_URL}artist?query=${safeQuery}&limit=${limit}&offset=${offset}&fmt=json`;
    const response = await safeMusicBrainzFetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return data.artists || [];
  } catch (error) {
    console.error("Sanatçı arama/keşif hatası:", error);
    throw error;
  }
};

// Albümler 
export const getExploreAlbums = async (
  query: string = "tag:rock",
  limit: number = 5,
  offset: number = 0
) => {
  try {
    const safeQuery = query.includes(":") ? query : encodeURIComponent(query);
    const url = `${BASE_URL}release?query=${safeQuery}&limit=${limit}&offset=${offset}&fmt=json`;
    const response = await safeMusicBrainzFetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return data.releases || [];
  } catch (error) {
    console.error("Albüm arama/keşif hatası:", error);
    throw error;
  }
};

// Şarkılar
export const getExploreSongs = async (
  query: string = "tag:rock",
  limit: number = 5,
  offset: number = 0
) => {
  try {
    const safeQuery = query.includes(":") ? query : encodeURIComponent(query);
    const url = `${BASE_URL}recording?query=${safeQuery}&limit=${limit}&offset=${offset}&fmt=json`;
    const response = await safeMusicBrainzFetch(url);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return data.recordings || [];
  } catch (error) {
    console.error("Şarkı arama/keşif hatası:", error);
    throw error;
  }
};

  // SearchScreen ekranında her harf yazıldığında ayrı ayrı 3 fonksiyon çağırmak yerine tek bir fonksiyonla Sanatçı, Albüm ve Şarkıları paralel olarak çekeriz.
export const searchAllMusic = async (searchQuery: string) => {
  try {
    const [artists, albums, songs] = await Promise.all([
      getExploreArtists(searchQuery, 10).catch(() => []),
      getExploreAlbums(searchQuery, 10).catch(() => []),
      getExploreSongs(searchQuery, 15).catch(() => []),
    ]);

    return {
      artists: artists || [],
      albums: albums || [],
      songs: songs || [],
    };
  } catch (error) {
    console.error("Birleşik arama hatası:", error);
    return { artists: [], albums: [], songs: [] };
  }
};

// Deezer üzerinden sanatçı görseli
export const getArtistImage = async (artistName: string): Promise<string | null> => {
  try {
    if (!artistName) return null;
    const url = `https://api.deezer.com/search/artist?q=${encodeURIComponent(artistName)}&limit=1`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.data && data.data.length > 0) {
      return data.data[0].picture_big || data.data[0].picture_medium || null;
    }
    return null;
  } catch (error) {
    return null;
  }
};

// Albüm Görseli
export const getAlbumImage = async (mbid: string, albumTitle?: string): Promise<string | null> => {
  try {
    if (mbid) {
      return `https://coverartarchive.org/release/${mbid}/front-250`;
    }
    if (albumTitle) {
      const deezerUrl = `https://api.deezer.com/search/album?q=${encodeURIComponent(albumTitle)}&limit=1`;
      const res = await fetch(deezerUrl);
      const data = await res.json();
      if (data.data && data.data.length > 0) {
        return data.data[0].cover_medium || data.data[0].cover_big || null;
      }
    }
    return null;
  } catch (error) {
    return null;
  }
};

// Şarkı Görseli
export const getSongImage = async (releaseId?: string,trackTitle?: string,artistName?: string): Promise<string | null> => {
  try {
    if (releaseId) {
      return `https://coverartarchive.org/release/${releaseId}/front-250`;
    }
    if (trackTitle) {
      const query = artistName ? `${trackTitle} ${artistName}` : trackTitle;
      const deezerUrl = `https://api.deezer.com/search/track?q=${encodeURIComponent(query)}&limit=1`;
      const res = await fetch(deezerUrl);
      const data = await res.json();
      if (data.data && data.data.length > 0) {
        return data.data[0].album?.cover_medium || data.data[0].album?.cover_big || null;
      }
    }
    return null;
  } catch (error) {
    return null;
  }
};

// Süre Formatlayıcı 
export const formatDuration = (ms?: number): string => {
  if (!ms || isNaN(ms)) return "0:00";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
};

// Sanatçı Detayı 
export const getFullArtistData = async (artistId: string) => {
  try {
    const detailsUrl = `${BASE_URL}artist/${artistId}?inc=releases+tags+genres&fmt=json`;
    const detailsRes = await safeMusicBrainzFetch(detailsUrl);
    if (!detailsRes.ok) throw new Error(`Artist details error: ${detailsRes.status}`);
    const detailsData = await detailsRes.json();

    const songsUrl = `${BASE_URL}recording?artist=${artistId}&limit=25&fmt=json`;
    const songsRes = await safeMusicBrainzFetch(songsUrl);
    if (!songsRes.ok) throw new Error(`Artist songs error: ${songsRes.status}`);
    const songsData = await songsRes.json();

    return {
      artist: detailsData,
      albums: detailsData?.releases || [],
      songs: songsData?.recordings || [],
    };
  } catch (error) {
    console.error("getFullArtistData hatası:", error);
    throw error;
  }
};

// Albüm Detayı ve Parça Listesi 
export const getAlbumDetails = async (releaseId: string) => {
  try {
    const url = `${BASE_URL}release/${releaseId}?inc=recordings+artist-credits&fmt=json`;
    const response = await safeMusicBrainzFetch(url);
    if (!response.ok) throw new Error(`Album details error: ${response.status}`);
    const data = await response.json();

    const tracks: any[] = [];
    let totalDurationMs = 0;

    if (data.media && Array.isArray(data.media)) {
      data.media.forEach((medium: any) => {
        if (medium.tracks && Array.isArray(medium.tracks)) {
          medium.tracks.forEach((t: any) => {
            tracks.push({
              id: t.recording?.id || t.id,
              position: t.position || t.number,
              title: t.title || t.recording?.title,
              length: t.length || t.recording?.length || 0,
              artistName:
                t["artist-credit"]?.[0]?.name ||
                data["artist-credit"]?.[0]?.name ||
                "Bilinmeyen Sanatçı",
            });
            if (t.length) totalDurationMs += t.length;
          });
        }
      });
    }

    const artistName =
      data["artist-credit"]?.[0]?.name || "Bilinmeyen Sanatçı";
    const releaseYear = data.date ? data.date.substring(0, 4) : "";

    return {
      album: data,
      tracks,
      artistName,
      releaseYear,
      trackCount: tracks.length || data["track-count"] || 0,
      totalDurationMs,
    };
  } catch (error) {
    console.error("getAlbumDetails hatası:", error);
    throw error;
  }
};

// Şarkı Detayı 
export const getSongDetails = async (recordingId: string) => {
  try {
    const url = `${BASE_URL}recording/${recordingId}?inc=artists+releases+tags&fmt=json`;
    const response = await safeMusicBrainzFetch(url);
    if (!response.ok) throw new Error(`Song details error: ${response.status}`);
    const data = await response.json();

    const artistName =
      data["artist-credit"]?.[0]?.name ||
      data["artist-credit"]?.[0]?.artist?.name ||
      "Bilinmeyen Sanatçı";

    const firstRelease = data.releases?.[0];
    const albumTitle = firstRelease?.title || "Single / Bilinmeyen Albüm";
    const releaseDate = firstRelease?.date || "Bilinmiyor";
    const releaseId = firstRelease?.id;

    const coverUrl = releaseId
      ? `https://coverartarchive.org/release/${releaseId}/front-250`
      : undefined;

    const genre =
      data.tags && data.tags.length > 0
        ? data.tags[0].name
        : "Genel / Alternatif";

    return {
      song: data,
      songTitle: data.title,
      artistName,
      albumTitle,
      releaseDate,
      releaseId,
      coverUrl,
      durationMs: data.length || 0,
      genre,
    };
  } catch (error) {
    console.error("getSongDetails hatası:", error);
    throw error;
  }
};

