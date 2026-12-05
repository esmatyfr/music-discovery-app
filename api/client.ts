import {MBArtist,MBArtistCredit,MBArtistDetail,MBRecording,MBRelease,MBReleaseDetail,AlbumTrack,DeezerSearchResponse} from "./types";

const BASE_URL = "https://musicbrainz.org/ws/2/";

// MusicBrainz, isteği kimin attığını bilmek için uygulama adı + iletişim adresi istiyor
const USER_AGENT = {
  "User-Agent": "SoundScape/1.0.0 (https://github.com/esmatyfr/music-discovery-app)",
  "Accept": "application/json",
};

const REQUEST_TIMEOUT = 10000; // 10 saniye
const MAX_RETRY = 2; // 503 gelirse en fazla 2 kez daha dene

let requestQueue: Promise<void> = Promise.resolve();

const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(() => resolve(), ms));

// İstek takılı kalırsa kuyruktaki diğer istekler de beklemesin diye 10 saniyede iptal ediyoruz
const fetchWithTimeout = async (url: string): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  try {
    return await fetch(url, { headers: USER_AGENT, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

export const safeMusicBrainzFetch = (url: string): Promise<Response> => {
  return new Promise((resolve, reject) => {
    requestQueue = requestQueue
      .then(() => delay(1100))
      .then(async () => {
        try {
          let res = await fetchWithTimeout(url);
          // 503 = MusicBrainz "çok hızlı istek atıyorsun" diyor. Biraz bekleyip tekrar deniyoruz,
          // her denemede bekleme süresi 2 katına çıkıyor (2 sn, 4 sn)
          for (let attempt = 1; res.status === 503 && attempt <= MAX_RETRY; attempt++) {
            await delay(1000 * 2 ** attempt);
            res = await fetchWithTimeout(url);
          }
          resolve(res);
        } catch (err) {
          reject(err);
        }
      });
  });
};

// Kullanıcının yazdığı aramada ":" "(" "/" gibi karakterler MusicBrainz'in arama dilinde özel anlam taşıyor.
// Başlarına "\" koyarak düz metin olarak aranmasını sağlıyoruz. ("tag:rock" gibi kendi sorgularımızda kullanmıyoruz.)
export const escapeSearchQuery = (text: string) =>
  text.replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, "\\$&");

// Kapak görseli adresi birçok ekranda kullanılıyor, tek yerden üretiyoruz
export const getCoverUrl = (releaseId?: string) =>
  releaseId ? `https://coverartarchive.org/release/${releaseId}/front-250` : undefined;

// API'den gelen "artist-credit" listesinden sanatçı adını alır
export const getArtistName = (credits?: MBArtistCredit[], fallback: string = "Bilinmeyen Sanatçı") =>
  credits?.[0]?.name || credits?.[0]?.artist?.name || fallback;

// Sanatçılar 
export const getExploreArtists = async (
  query: string = "tag:rock",
  limit: number = 5,
  offset: number = 0
): Promise<MBArtist[]> => {
  try {
    // Sorguyu her zaman URL'ye uygun hale getiriyoruz (boşluk, &, # gibi karakterler isteği bozmasın)
    const url = `${BASE_URL}artist?query=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}&fmt=json`;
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
): Promise<MBRelease[]> => {
  try {
    // Sorguyu her zaman URL'ye uygun hale getiriyoruz (boşluk, &, # gibi karakterler isteği bozmasın)
    const url = `${BASE_URL}release?query=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}&fmt=json`;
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
): Promise<MBRecording[]> => {
  try {
    // Sorguyu her zaman URL'ye uygun hale getiriyoruz (boşluk, &, # gibi karakterler isteği bozmasın)
    const url = `${BASE_URL}recording?query=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}&fmt=json`;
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
// Promise.allSettled: biri hata verse bile diğerlerinin sonucunu bekler. Böylece sadece şarkı araması
// başarısız olursa sanatçı ve albümleri yine gösterebiliyoruz.
export const searchAllMusic = async (searchQuery: string) => {
  const safeQuery = escapeSearchQuery(searchQuery);
  const [artists, albums, songs] = await Promise.allSettled([
    getExploreArtists(safeQuery, 10),
    getExploreAlbums(safeQuery, 10),
    getExploreSongs(safeQuery, 15),
  ]);

  // Üçü birden başarısızsa (internet yok gibi) hatayı ekrana iletiyoruz.
  // Eskiden burada boş liste dönüyordu ve kullanıcı "Sonuç bulunamadı" görüyordu.
  if (artists.status === "rejected" && albums.status === "rejected" && songs.status === "rejected") {
    throw new Error("Arama yapılamadı, bağlantıyı kontrol edin.");
  }

  return {
    artists: artists.status === "fulfilled" ? artists.value : [],
    albums: albums.status === "fulfilled" ? albums.value : [],
    songs: songs.status === "fulfilled" ? songs.value : [],
  };
};

// Deezer üzerinden sanatçı görseli
export const getArtistImage = async (artistName: string): Promise<string | null> => {
  try {
    if (!artistName) return null;
    const url = `https://api.deezer.com/search/artist?q=${encodeURIComponent(artistName)}&limit=1`;
    const res = await fetch(url);
    const data: DeezerSearchResponse = await res.json();
    if (data.data && data.data.length > 0) {
      return data.data[0].picture_big || data.data[0].picture_medium || null;
    }
    return null;
  } catch {
    return null;
  }
};

// MusicBrainz sanatçı tipini İngilizce gönderiyor ("Person", "Group"), ekranda Türkçe gösteriyoruz
const ARTIST_TYPES: Record<string, string> = {
  Person: "SOLO SANATÇI",
  Group: "GRUP",
  Orchestra: "ORKESTRA",
  Choir: "KORO",
  Character: "KARAKTER",
  Other: "DİĞER",
};
export const formatArtistType = (type?: string) =>
  (type && ARTIST_TYPES[type]) || "SANATÇI";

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
    const detailsData: MBArtistDetail = await detailsRes.json();

    const songsUrl = `${BASE_URL}recording?artist=${artistId}&limit=25&fmt=json`;
    const songsRes = await safeMusicBrainzFetch(songsUrl);
    if (!songsRes.ok) throw new Error(`Artist songs error: ${songsRes.status}`);
    const songsData: { recordings?: MBRecording[] } = await songsRes.json();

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
    const data: MBReleaseDetail = await response.json();

    const tracks: AlbumTrack[] = [];
    let totalDurationMs = 0;

    if (data.media && Array.isArray(data.media)) {
      data.media.forEach((medium) => {
        if (medium.tracks && Array.isArray(medium.tracks)) {
          medium.tracks.forEach((t) => {
            tracks.push({
              id: t.recording?.id || t.id,
              position: t.position || t.number,
              title: t.title || t.recording?.title,
              length: t.length || t.recording?.length || 0,
              artistName: getArtistName(t["artist-credit"], getArtistName(data["artist-credit"])),
            });
            if (t.length) totalDurationMs += t.length;
          });
        }
      });
    }

    const artistName = getArtistName(data["artist-credit"]);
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
    const data: MBRecording = await response.json();

    const artistName = getArtistName(data["artist-credit"]);

    const firstRelease = data.releases?.[0];
    const albumTitle = firstRelease?.title || "Tekli / Bilinmeyen Albüm";
    const releaseDate = firstRelease?.date || "Bilinmiyor";
    const releaseId = firstRelease?.id;

    const coverUrl = getCoverUrl(releaseId);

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

