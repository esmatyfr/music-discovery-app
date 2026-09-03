import React from "react";
import { MusicProvider } from "./storage/MusicContext";
import { AppNavigator } from "./navigation/Navigator";

export default function App() {
  return (
    <MusicProvider>
      <AppNavigator />
    </MusicProvider>
  );
}