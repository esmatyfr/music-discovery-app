import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UnifiedMusicItem {
  id: string;
  name: string;
  type: 'artist' | 'release' | 'recording';
  imageUrl?: string;
  subtitle?: string; 
}

const FAVORITES_KEY = '@music_app_favorites';
const RECENTLY_VIEWED_KEY = '@music_app_recently_viewed';
const RECENTLY_VIEWED_LIMIT = 20;
const POPULAR_ARTISTS_KEY = '@home_cache_artists';
const POPULAR_ALBUMS_KEY = '@home_cache_albums';
const POPULAR_SONGS_KEY = '@home_cache_songs';

// FAVORİLER
export const getFavorites = async (): Promise<UnifiedMusicItem[]> => {
    try {
        const jsonValue = await AsyncStorage.getItem(FAVORITES_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
        console.error('Favoriler çekilirken hata:', error);
        return [];
    }
};
export const toggleFavorite = async (item: UnifiedMusicItem): Promise<void> => {
    try {
        const favorites = await getFavorites();
        const isAlreadyFavorite = favorites.some(fav => fav.id === item.id);
        let updatedFavorites: UnifiedMusicItem[];
        if (isAlreadyFavorite) {
            updatedFavorites = favorites.filter(fav => fav.id !== item.id);
        } else {
            updatedFavorites = [item, ...favorites];
        }
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
    } catch (error) {
        console.error('Favori eklenirken veya çıkarılırken hata:', error);
    }
};
export const isFavorite = async (id: string): Promise<boolean> => {
    try {
        const favorites = await getFavorites();
        return favorites.some(fav => fav.id === id);
    } catch (error) {
        console.error('Favori kontrol edilirken hata:', error);
        return false;
    }
};
export const clearFavorites = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(FAVORITES_KEY);
    }catch (error) {
        console.error('Favoriler temizlenirken hata:', error);
    }
};

// SON GÖRÜNTÜLENENLER 
export const getRecentlyViewed = async (): Promise<UnifiedMusicItem[]> => {
    try {
        const jsonValue = await AsyncStorage.getItem(RECENTLY_VIEWED_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
        console.error('Son görüntülenenler çekilirken hata:', error);
        return [];
    }
};
export const addRecentlyViewed = async (item: UnifiedMusicItem): Promise<void> => {
    try {
        const recentlyViewed = await getRecentlyViewed();       
        const filteredList = recentlyViewed.filter(viewed => viewed.id !== item.id);
        let updatedRecentlyViewed = [item, ...filteredList];
        if (updatedRecentlyViewed.length > RECENTLY_VIEWED_LIMIT) {
            updatedRecentlyViewed = updatedRecentlyViewed.slice(0, RECENTLY_VIEWED_LIMIT);
        }
        await AsyncStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updatedRecentlyViewed));
    } catch (error) {
        console.error('Son görüntülenen eklenirken hata:', error);
    }
};
export const clearRecentlyViewed = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem(RECENTLY_VIEWED_KEY);
    } catch (error) {
        console.error('Son görüntülenenler temizlenirken hata:', error);
    }
};

// Ana ekrandaki verileri Depoya eklemek için
export const saveHomeCache = async (data: {artists?: any[], albums?: any[], songs?: any[]}): Promise<void> => {
    try {
        if (data.artists) {
            await AsyncStorage.setItem(POPULAR_ARTISTS_KEY, JSON.stringify(data.artists));
        }
        if (data.albums) {
            await AsyncStorage.setItem(POPULAR_ALBUMS_KEY, JSON.stringify(data.albums));
        }
        if (data.songs) {
            await AsyncStorage.setItem(POPULAR_SONGS_KEY, JSON.stringify(data.songs));
        }
    } catch (error) {
        console.error('Ana ekrandaki veriler depoya kaydedilirken hata:', error);
    }
};
// Ana ekrandaki verileri Depodan çekmek için
export const getHomeCache = async (): Promise<{artists: any[], albums: any[], songs: any[]}> => {
    try {
        const artistsJson = await AsyncStorage.getItem(POPULAR_ARTISTS_KEY);
        const albumsJson = await AsyncStorage.getItem(POPULAR_ALBUMS_KEY);
        const songsJson = await AsyncStorage.getItem(POPULAR_SONGS_KEY);
        return {
            artists: artistsJson ? JSON.parse(artistsJson) : [],
            albums: albumsJson ? JSON.parse(albumsJson) : [],
            songs: songsJson ? JSON.parse(songsJson) : [],
        };
    } catch (error) {
        console.error('Ana ekrandaki veriler depodan çekilirken hata:', error);
        return { artists: [], albums: [], songs: [] };
    }
};