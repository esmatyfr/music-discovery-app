import { Image, StyleSheet } from "react-native";

export const RoundImage = ({ source, size = 100 }: { source?: string; size?: number }) => {
  return (
    <Image
        resizeMode="cover"
        source={{ uri: source }}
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
});