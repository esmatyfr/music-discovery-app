import React, { useState } from "react";
import { Image, StyleSheet, View, Text } from "react-native";
import { COLORS } from "../constants/theme";

export const RoundImage = ({ source, size = 100 }: { source?: string; size?: number }) => {
  const [hasError, setHasError] = useState(false);
  // SquareImage'daki gibi: görsel yoksa veya yüklenemediyse boş daire yerine yer tutucu gösteriyoruz
  if (!source || hasError) {
    return (
      <View
        style={[
          styles.placeholder,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
      >
        <Text style={[styles.placeholderIcon, { fontSize: size * 0.35 }]}>🎤</Text>
      </View>
    );
  }
  return (
    <Image
        resizeMode="cover"
        source={{ uri: source }}
        onError={() => setHasError(true)}
        style={[
            styles.image,
            { width: size, height: size, borderRadius: size / 2 }
        ]}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    overflow: 'hidden',
  },
  placeholder: {
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  placeholderIcon: {
    opacity: 0.5,
  },
});
