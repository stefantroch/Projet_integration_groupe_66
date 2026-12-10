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

  // Tant que les polices ne sont pas chargées, on n'affiche rien
  if (!fontsLoaded) return null;

  return (
    <AccessibiliteProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AccessibiliteProvider>
  );
}
