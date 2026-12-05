import React, { useState } from "react";
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  Text,
  Keyboard,
} from "react-native";
import Feather from "@react-native-vector-icons/feather";
import { COLORS } from "../constants/theme";

interface SearchBarProps {
  value?: string;
  onChangeText?: (text: string) => void;
  onSearch?: () => void;
  placeholder?: string;
}

export const SearchBar = ({value = "",onChangeText,onSearch,placeholder = "Şarkı, albüm veya sanatçı ara...",}: SearchBarProps) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleSearchSubmit = () => {
    Keyboard.dismiss();
    if (onSearch) {
      onSearch();
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.inputWrapper, isFocused && styles.inputFocused]}>
        <Feather
          name="search"
          size={18}
          color={isFocused ? COLORS.primary : COLORS.textSecondary}
        />

        <TextInput
          placeholder={placeholder}
          placeholderTextColor={COLORS.textSecondary}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChangeText={onChangeText}
          value={value}
          returnKeyType="search"
          onSubmitEditing={handleSearchSubmit}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {(value?.length ?? 0) > 0 && (
          <TouchableOpacity
            onPress={() => onChangeText && onChangeText("")}
            style={styles.clearIcon}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Feather name="x" size={14} color={COLORS.text} />
          </TouchableOpacity>
        )}
      </View>

      {onSearch && (
        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleSearchSubmit}
          activeOpacity={0.8}
        >
          <Text style={styles.searchButtonText}>Ara</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 12,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: "row",
    height: 50,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 14,
    alignItems: "center",
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.08)",
  },
  // Arama kutusuna odaklanınca kenarlık tema rengine dönüyor
  inputFocused: {
    borderColor: COLORS.primary,
  },
  input: {
    flex: 1,
    marginLeft: 8,
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "500",
  },
  clearIcon: {
    borderRadius: 10,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    padding: 3,
  },
  searchButton: {
    height: 50,
    paddingHorizontal: 18,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  searchButtonText: {
    color: COLORS.background,
    fontSize: 15,
    fontWeight: "800",
  },
});