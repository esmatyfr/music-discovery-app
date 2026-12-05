import React, { useEffect, useState } from 'react';
import { Text, StyleSheet, TouchableOpacity } from 'react-native';
import { getArtistImage } from '../api/client';
import { COLORS } from '../constants/theme';
import { RoundImage } from './RoundImage';

interface ArtistCardProps {
  name: string;
  genre?: string;
  country?: string;
  width: number;
  height?: number;
  onPress?: (imageUrl?: string) => void; // kartın zaten indirdiği görseli ekrana iletir
}

export const ArtistCard = ({name,genre,country,width,onPress,}: ArtistCardProps) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  // Deezer API üzerinden sanatçı görselini çeker
  // Albümlerde doğrudan id (MBID) kullanabiliyorduk çünkü Cover Art Archive albüm ID'sini doğrudan anlar. Sanatçılarda ise Deezer'a "Bana bu isimdeki sanatçının profil fotoğrafını ver" diyebilmek için getArtistImage(name) çağrısına name parametresini geçiyoruz.
  useEffect(() => {
    let isMounted = true;
    if (name) {
      getArtistImage(name).then((url) => {
        if (isMounted && url) setImageUrl(url);
      });
    }
    return () => {
      isMounted = false;
    };
  }, [name]);

  // Tür veya ülke yoksa uydurma değer (eskiden "INDIE" / "GLOBAL") göstermek yerine olanı gösteriyoruz
  const subtitle = [genre, country].filter(Boolean).join(' • ') || 'SANATÇI';

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress?.(imageUrl || undefined)}
      style={[styles.container, { width }]}
    >
      <RoundImage
        source={imageUrl || undefined}
        size={width}
      />

      <Text style={styles.artistName} numberOfLines={1}>
        {name}
      </Text>

      <Text style={styles.subtitle} numberOfLines={1}>
        {subtitle.toUpperCase()}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginRight: 16,
  },
  artistName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 10,
    width: '100%',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textAlign: 'center',
    marginTop: 3,
    width: '100%',
  },
});