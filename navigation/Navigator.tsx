import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import {createNativeStackNavigator,NativeStackNavigationProp} from "@react-navigation/native-stack";
import {createBottomTabNavigator,BottomTabBarProps} from "@react-navigation/bottom-tabs";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "@react-native-vector-icons/feather";

import { HomeScreen } from "../screens/HomeScreen";
import { SearchScreen } from "../screens/SearchScreen";
import { FavoritesScreen } from "../screens/FavoritesScreen";
import { AllArtistsScreen } from "../screens/AllArtistsScreen";
import { AllAlbumsScreen } from "../screens/AllAlbumsScreen";
import { AllSongsScreen } from "../screens/AllSongsScreen";
import { ArtistDetailScreen } from "../screens/ArtistDetailScreen";
import { AlbumDetailScreen } from "../screens/AlbumDetailScreen";
import { SongDetailScreen } from "../screens/SongDetailScreen";
import { COLORS } from "../constants/theme";

// Ekrana geçişler için parametre tipleri
export type RootStackParamList = {
  MainTabs: undefined;
  AllArtists: undefined;
  AllAlbums: undefined;
  AllSongs: undefined;
  ArtistDetail: {
    artistId: string;
    artistName: string;
    imageUrl?: string;
  };
  AlbumDetail: {
    albumId: string;
    albumTitle: string;
    imageUrl?: string;
  };
  SongDetail: {
    songId: string;
    songTitle: string;
    imageUrl?: string;
  };
};

export type MainTabParamList = {
  HomeTab: undefined;
  SearchTab: undefined;
  FavoritesTab: undefined;
};

// Ekranlarda useNavigation<RootNavigation>() diyerek navigate("AlbumDetail", {...}) çağrılarının
// parametrelerini TypeScript'e kontrol ettiriyoruz. Yanlış ekran adı veya eksik parametre derlemede hata verir.
export type RootNavigation = NativeStackNavigationProp<RootStackParamList>;

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const tabs = [
    { name: "HomeTab", label: "Ana Sayfa", icon: "home" },
    { name: "SearchTab", label: "Ara", icon: "search" },
    { name: "FavoritesTab", label: "Favoriler", icon: "heart" },
  ] as const;

  return (
    <View style={styles.tabBar}>
      {tabs.map((tab, index) => {
        const isFocused = state.index === index;
        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: state.routes[index].key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(state.routes[index].name);
          }
        };

        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tabItem}
            onPress={onPress}
            activeOpacity={0.7}
          >
            <Feather
              name={tab.icon}
              size={20}
              color={isFocused ? COLORS.primary : COLORS.textSecondary}
              style={styles.tabIcon}
            />
            <Text style={[styles.tabLabel, isFocused && styles.activeTabColor]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// Alt menüyü render içinde tanımlamak yerine dışarıda tanımlıyoruz; böylece her render'da yeni bileşen oluşmuyor
const renderTabBar = (props: BottomTabBarProps) => <CustomTabBar {...props} />;

// 3. Tab Menüsü (Home, Search, Favorites)
function MainTabsNavigator() {
  return (
    <Tab.Navigator
      tabBar={renderTabBar}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} />
      <Tab.Screen name="SearchTab" component={SearchScreen} />
      <Tab.Screen name="FavoritesTab" component={FavoritesScreen} />
    </Tab.Navigator>
  );
}

// 4. Ana Kök Navigatör
export function AppNavigator() {
  return (
    <SafeAreaView style={styles.container}>
      <NavigationContainer>
        <RootStack.Navigator
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
          }}
        >
          {/* Alt Menülü Ana Sayfalar */}
          <RootStack.Screen name="MainTabs" component={MainTabsNavigator} />

          {/* Tümünü Gör Sayfaları */}
          <RootStack.Screen name="AllArtists" component={AllArtistsScreen} />
          <RootStack.Screen name="AllAlbums" component={AllAlbumsScreen} />
          <RootStack.Screen name="AllSongs" component={AllSongsScreen} />

          {/* Detay Sayfaları */}
          <RootStack.Screen
            name="ArtistDetail"
            component={ArtistDetailScreen}
          />
          <RootStack.Screen name="AlbumDetail" component={AlbumDetailScreen} />
          <RootStack.Screen name="SongDetail" component={SongDetailScreen} />
        </RootStack.Navigator>
      </NavigationContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background || "#0D111A",
  },
  tabBar: {
    flexDirection: "row",
    height: 60,
    backgroundColor: "#161922",
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.08)",
    justifyContent: "space-around",
    alignItems: "center",
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  tabIcon: {
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 11,
    color: "#8A92A6",
    fontWeight: "600",
  },
  activeTabColor: {
    color: COLORS.primary || "#FF4D67",
    opacity: 1,
  },
});