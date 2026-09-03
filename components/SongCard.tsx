import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { formatDuration } from "../api/client";
import { SquareImage } from "./SquareImage";
import { COLORS } from "../constants/theme";

interface SongCardProps {
  id: string;
  index?: number;
  title: string;
  artistName?: string;
  releaseId?: string;
  durationMs?: number;
  onPress?: () => void;
  isFavorite?: boolean;
  onFavoritePress?: () => void;
}

export const SongCard = ({id,index,title, artistName = "Bilinmeyen Sanatçı",releaseId,durationMs,onPress,isFavorite = false,onFavoritePress,}: SongCardProps) => {
  const imageUrl = releaseId
    ? `https://coverartarchive.org/release/${releaseId}/front-250`
    : undefined;

  return (
    <TouchableOpacity
      style={styles.musicRow}
      activeOpacity={0.7}
      onPress={onPress}
    >
      {index !== undefined && (
        <Text style={styles.musicNumber}>{index + 1}</Text>
      )}

      <SquareImage source={imageUrl} size={48} />

      <View style={styles.musicInfo}>
        <Text style={styles.musicTitle} numberOfLines={1}>
          {title || "İsimsiz Şarkı"}
        </Text>
        <Text style={styles.musicArtist} numberOfLines={1}>
          {artistName}
        </Text>
      </View>

      <Text style={styles.musicDuration}>{formatDuration(durationMs)}</Text>

      {/* Kalp butonu kısmı*/}
      {onFavoritePress && (
        <TouchableOpacity
          style={styles.favoriteButton}
          activeOpacity={0.6}
          onPress={onFavoritePress}
        >
          <Text style={styles.favoriteIcon}>{isFavorite ? "❤️" : "🤍"}</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  musicRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  musicNumber: {
    width: 24,
    color: COLORS?.textSecondary || "#8E9BAE",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    marginRight: 8,
  },
  musicInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  musicTitle: {
    color: COLORS?.text || "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  musicArtist: {
    color: COLORS?.textSecondary || "#8E9BAE",
    fontSize: 13,
  },
  musicDuration: {
    color: COLORS?.textSecondary || "#8E9BAE",
    fontSize: 13,
    marginLeft: 8,
  },
  favoriteButton: {
    paddingLeft: 12,
    paddingVertical: 4,
  },
  favoriteIcon: {
    fontSize: 16,
  },
});