import React, { useState } from "react";
import { Image, StyleSheet, View, Text, ImageSourcePropType } from "react-native";
import { COLORS } from "../constants/theme";

interface SquareImageProps {
  source?: string | { uri?: string };
  size?: number;
}

export const SquareImage = ({ source, size = 100 }: SquareImageProps) => {
  const [hasError, setHasError] = useState(false);
  const imageSource: ImageSourcePropType | undefined =
    typeof source === "string" ? { uri: source } : source;
  // Görsel yoksa veya yüklenirken hata aldıysa
  if (!source || hasError || !imageSource) {
    return (
      <View style={[styles.placeholder, { width: size, height: size }]}>
        <Text style={[styles.placeholderIcon, { fontSize: size * 0.3 }]}>🎵</Text>
      </View>
    );
  }
  return (
    <Image
      resizeMode="cover"
      source={imageSource}
      onError={() => setHasError(true)}
      style={[styles.image, { width: size, height: size }]}
    />
  );
};

const styles = StyleSheet.create({
  image: {
    overflow: "hidden",
    borderRadius: 12,
  },
  placeholder: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  placeholderIcon: {
    opacity: 0.5,
  },
});