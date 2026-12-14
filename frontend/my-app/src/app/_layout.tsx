import { useEffect } from "react";
import { Platform } from "react-native";
import { Stack } from "expo-router";
import {
  useFonts,
  Sora_400Regular,
  Sora_600SemiBold,
  Sora_700Bold,
  Sora_800ExtraBold,
} from "@expo-google-fonts/sora";
import { AccessibiliteProvider } from "@/lib/accessibilite";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Sora_400Regular,
    Sora_600SemiBold,
    Sora_700Bold,
    Sora_800ExtraBold,
  });

  // Version web : contenu en français pour les lecteurs d'écran (WCAG 3.1.1).
  // Fait ici et pas dans un +html.tsx : avec Expo 58, un +html.tsx vide la page (aucun script).
  useEffect(() => {
    if (Platform.OS === "web") document.documentElement.lang = "fr";
  }, []);

  // Tant que les polices ne sont pas chargées, on n'affiche rien
  if (!fontsLoaded) return null;

  return (
    <AccessibiliteProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AccessibiliteProvider>
  );
}
