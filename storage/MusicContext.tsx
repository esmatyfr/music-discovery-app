import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { RootNavigation } from '../navigation/Navigator';
import {getFavorites,toggleFavorite as setStorageFavorite,clearFavorites as clearStorageFavorites,getRecentlyViewed,addRecentlyViewed as setStorageRecent,clearRecentlyViewed as clearStorageRecent,UnifiedMusicItem} from './index';

interface MusicContextType {
  favorites: UnifiedMusicItem[];
  recentlyViewed: UnifiedMusicItem[];
  toggleFav: (item: UnifiedMusicItem) => Promise<void>;
  isFav: (id: string) => boolean;
  clearFavs: () => Promise<void>;
  addToRecent: (item: UnifiedMusicItem) => Promise<void>;
  clearRecent: () => Promise<void>;
  openDetail: (item: UnifiedMusicItem, navigation: RootNavigation) => Promise<void>;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export const MusicProvider = ({ children }: { children: ReactNode }) => {
  const [favorites, setFavorites] = useState<UnifiedMusicItem[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<UnifiedMusicItem[]>([]);

  useEffect(() => {
    const loadInitialData = async () => {
      const favs = await getFavorites();
      const recents = await getRecentlyViewed();
      setFavorites(favs);
      setRecentlyViewed(recents);
    };
    loadInitialData();
  }, []);

  // Favori ekle çıkar
  const toggleFav = async (item: UnifiedMusicItem) => {
    await setStorageFavorite(item);
    setFavorites((prev) => {
      const exists = prev.some((fav) => fav.id === item.id);
      return exists ? prev.filter((fav) => fav.id !== item.id) : [item, ...prev];
    });
  };

  // Favorilerde var mı yok mu
  const isFav = (id: string) => {
    return favorites.some((fav) => fav.id === id);
  };

  // Favorilerin tamamını temizle
  const clearFavs = async () => {
    await clearStorageFavorites();
    setFavorites([]);
  };

  // Son görüntülenenlere ekle
  const addToRecent = async (item: UnifiedMusicItem) => {
    await setStorageRecent(item);
    setRecentlyViewed((prev) => [item, ...prev.filter((i) => i.id !== item.id)]);
  };

  // Son görüntülenenleri tamamını temizle
  const clearRecent = async () => {
    await clearStorageRecent();
    setRecentlyViewed([]);
  };

  // Detay açma ve son görüntülenenlere ekleme
  const openDetail = async (item: UnifiedMusicItem, navigation: RootNavigation) => {
    await addToRecent(item);

    if (item.type === 'artist') {
      navigation.navigate('ArtistDetail', {
        artistId: item.id,
        artistName: item.name,
        imageUrl: item.imageUrl,
      });
    } else if (item.type === 'release') {
      navigation.navigate('AlbumDetail', {
        albumId: item.id,
        albumTitle: item.name,
        imageUrl: item.imageUrl,
      });
    } else if (item.type === 'recording') {
      navigation.navigate('SongDetail', {
        songId: item.id,
        songTitle: item.name,
        imageUrl: item.imageUrl,
      });
    }
  };

  return (
    <MusicContext.Provider value={{favorites,recentlyViewed,toggleFav,isFav,clearFavs,addToRecent,clearRecent,openDetail}}>
      {children}
    </MusicContext.Provider>
  );
};

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error('useMusic hooku MusicProvider içerisinde kullanılmalıdır!');
  }
  return context;
};