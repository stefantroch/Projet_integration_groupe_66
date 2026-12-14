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
import { colors } from "@/constants/theme";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Sora_400Regular,
    Sora_600SemiBold,
    Sora_700Bold,
    Sora_800ExtraBold,
  });

  // Version web : contenu en français pour les lecteurs d'écran (WCAG 3.1.1).
  // Fait ici et pas dans un +html.tsx : avec Expo 58, un +html.tsx vide la page (aucun script).
  // Fond sombre sur toute la page web : sinon Safari (iPhone) montre du blanc
  // sous la barre d'outils et sur les côtés. theme-color colore aussi la barre du navigateur.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    document.documentElement.lang = "fr";
    document.documentElement.style.backgroundColor = colors.background;
    document.body.style.backgroundColor = colors.background;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = colors.background;
  }, []);

  // Tant que les polices ne sont pas chargées, on n'affiche rien
  if (!fontsLoaded) return null;

  return (
    <AccessibiliteProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AccessibiliteProvider>
  );
}
