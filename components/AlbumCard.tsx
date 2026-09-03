import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { COLORS } from "../constants/theme";
import { SquareImage } from "./SquareImage";

interface AlbumCardProps {
  id: string; // MBID
  title?: string;
  artistName?: string;
  year?: string;
  size?: number;
  onPress?: () => void;
}

export const AlbumCard = ({id,title,artistName,year,size = 140,onPress,}: AlbumCardProps) => {
  // Fetch atmak yerine doğrudan Cover Art Archive URL'si kullanıyoruz çünkü useEfect ile fetch atmak gereksiz APİ çağrısına sebep olduğundan API limitine takılıyordum bundan dolayı direkt URL kullanmak daha mantıklı oldu.
  const imageUrl = id ? `https://coverartarchive.org/release/${id}/front-250` : undefined;
  const subtitle = [artistName, year].filter(Boolean).join(" • ");
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.albumCard, { width: size }]}
    >
      <SquareImage size={size} source={imageUrl} />
      <Text style={styles.albumTitle} numberOfLines={1}>{title || "İsimsiz Albüm"}</Text>
      {subtitle ? (
        <Text style={styles.albumSubtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  albumCard: {
    width: 140,
  },
  albumTitle: {
    color: COLORS?.text || "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
  },
  albumSubtitle: {
    color: COLORS?.textSecondary || "#8E9BAE",
    fontSize: 12,
    marginTop: 2,
  },
});