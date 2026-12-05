import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { RoundImage } from "./RoundImage";
import { getArtistImage } from "../api/client";
import { COLORS } from "../constants/theme";

interface ArtistListItemProps {
  name: string;
  country?: string;
  type?: string;
  height: number;
  onPress?: (imageUrl?: string) => void; // kartın zaten indirdiği görseli ekrana iletir
}

export const ArtistListItem = ({name,country,type,height,onPress,}: ArtistListItemProps) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    getArtistImage(name).then((url) => {
      if (isMounted && url) setImageUrl(url);
    });
    return () => {
      isMounted = false;
    };
  }, [name]);

  const imageSize = height * 0.65;

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[styles.itemContainer, { height }]}
      onPress={() => onPress?.(imageUrl || undefined)}
    >
      <View style={[styles.imageContainer, { width: imageSize, height: imageSize }]}>
        <RoundImage
          source={imageUrl || undefined}
          size={imageSize}
        />
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.artistName} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {[country, type].filter(Boolean).join(" • ")}
        </Text>
      </View>

      <View style={styles.arrowContainer}>
        <Text style={styles.arrow}>›</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  itemContainer: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  imageContainer: {
    overflow: "hidden",
  },
  infoContainer: {
    flex: 1,
    marginLeft: 16,
    justifyContent: "center",
  },
  artistName: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  arrowContainer: {
    paddingLeft: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  arrow: {
    color: COLORS.textSecondary,
    fontSize: 26,
    fontWeight: "300",
  },
});
