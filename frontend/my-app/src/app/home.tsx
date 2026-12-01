import { View, Text, Pressable, StyleSheet } from "react-native";
import { authClient } from "@/lib/auth-client";
import { colors, fonts, radius } from "@/constants/theme";
import { router } from "expo-router";

const sections = ["Ma collection", "Capturer", "Habitat", "Succès"];

export default function AccueilScreen() {
  const { data: session } = authClient.useSession(); //n

  return (
    <View style={styles.container}>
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
          {sections.map((section) => (
            <Pressable
              key={section}
              style={styles.tile}
              onPress={() =>{
                if (section === "Ma collection") router.push("/collection");
                if (section === "Capturer") router.push("/capture");
                if (section === "Succès") router.push("/succes");
                if (section === "Habitat") router.push("/habitat");
              }}
            >
              <View style={styles.tileButton}>
                <Text style={styles.tileText}>{section}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 24,
    paddingTop: 60,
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
  tile: {
    width: "48%",
    aspectRatio: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    justifyContent: "flex-end",
    padding: 12,
  },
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
