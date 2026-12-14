import { View, Text, Pressable, ScrollView, StyleSheet, ImageBackground } from "react-native";
import { authClient } from "@/lib/auth-client";
import { colors, fonts, radius } from "@/constants/theme";
import { photoAccueil } from "@/lib/photos";
import { router } from "expo-router";

const sections = ["Ma collection", "Capturer", "Habitat", "Succès", "Quiz"];

// Clé de l'image de chaque case, stockée en base
const imagesAccueil: Record<string, string> = {
  "Ma collection": "accueil:collection",
  Capturer: "accueil:capturer",
  Habitat: "accueil:habitat",
  "Succès": "accueil:succes",
  Quiz: "accueil:quiz",
};

const routes: Record<string, "/collection" | "/capture" | "/habitat" | "/succes" | "/quiz"> = {
  "Ma collection": "/collection",
  Capturer: "/capture",
  Habitat: "/habitat",
  "Succès": "/succes",
  Quiz: "/quiz",
};

function Tuile({ section }: { section: string }) {
  // Pas d'image en base pour une section => fond simple avec un emoji
  const uri = photoAccueil(section, imagesAccueil[section]);

  const etiquette = (
    <View style={styles.tileButton}>
      <Text style={styles.tileText}>{section}</Text>
    </View>
  );

  return (
    <Pressable
      style={styles.tile}
      onPress={() => router.push(routes[section])}
      accessibilityRole="button"
      accessibilityLabel={section}
    >
      {uri ? (
        <ImageBackground
          source={{ uri }}
          style={styles.tileImage}
          imageStyle={styles.tileImageFond}
        >
          {etiquette}
        </ImageBackground>
      ) : (
        <View style={[styles.tileImage, styles.tileSansImage]}>
          <Text style={styles.tileEmoji}>🧠</Text>
          {etiquette}
        </View>
      )}
    </Pressable>
  );
}

export default function AccueilScreen() {
  const { data: session } = authClient.useSession(); //n

  const sectionsGrille = sections.slice(0, 4);
  const sectionDuBas = sections[4];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>Capturama</Text>
          <Pressable
            style={styles.profileButton}
            onPress={() => router.push("/profile")}
            accessibilityRole="button"
            accessibilityLabel="Voir mon profil"
          >
            <Text style={styles.profileText}>Profil</Text>
          </Pressable>
        </View>
        <Text style={styles.title}>Bienvenue {session?.user.name}</Text>
        <Text style={styles.subtitle}>Que veux-tu faire aujourd’hui ?</Text>

        <View style={styles.grid}>
          {sectionsGrille.map((section) => (
            <Tuile key={section} section={section} />
          ))}
        </View>

        {/* 5e tuile centrée sous les deux du bas */}
        <View style={styles.rangeeCentree}>
          <Tuile section={sectionDuBas} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 60,
    paddingBottom: 48,
  },
  content: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    gap: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: { fontSize: 18, fontFamily: fonts.extrabold, color: colors.accent },
  profileButton: {
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  profileText: { color: colors.background, fontSize: 14, fontFamily: fonts.bold },
  title: { fontSize: 32, fontFamily: fonts.extrabold, color: colors.text },
  subtitle: { fontSize: 16, fontFamily: fonts.regular, color: colors.textMuted, marginBottom: 16 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 16,
  },
  rangeeCentree: {
    alignItems: "center",
    marginTop: 8,
  },
  tile: {
    width: "48%",
    aspectRatio: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    overflow: "hidden",
  },
  tileImage: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 12,
  },
  tileSansImage: {
    backgroundColor: colors.surface,
  },
  tileEmoji: {
    fontSize: 56,
    textAlign: "center",
    flex: 1,
    textAlignVertical: "center",
  },
  tileImageFond: { borderRadius: radius.card },
  tileButton: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    paddingVertical: 10,
  },
  tileText: {
    color: colors.text,
    textAlign: "center",
    fontSize: 16,
    fontFamily: fonts.semibold,
  },
});