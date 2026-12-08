import { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import { Redirect, router } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { getApi } from "@/lib/api";
import { colors, fonts, radius } from "@/constants/theme";

export default function ProfilScreen() {
  const { data: session, isPending } = authClient.useSession();
  // Le serveur répond 403 à un non-admin : on n'affiche le bouton admin que si l'appel réussit
  const [estAdmin, setEstAdmin] = useState(false);

  useEffect(() => {
    if (!session) return;
    getApi("/admin/utilisateurs")
      .then(() => setEstAdmin(true))
      .catch(() => setEstAdmin(false));
  }, [session]);

  if (isPending) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  // Sans session, retour à l'écran de connexion.
  if (!session) {
    return <Redirect href="/" />;
  }

  const handleSignOut = async () => {
    await authClient.signOut();
    router.replace("/");
  };

  const { user } = session;
  const initiale = user.name?.charAt(0).toUpperCase() ?? "?";
  const membreDepuis = new Date(user.createdAt).toLocaleDateString("fr-BE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Pressable onPress={() => router.back()} accessibilityRole="button">
          <Text style={styles.back}>‹ Retour</Text>
        </Pressable>

        <Text style={styles.title}>Mon profil</Text>

        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initiale}</Text>
          </View>

          <InfoRow label="Nom" value={user.name} />
          <InfoRow label="Email" value={user.email} />
          <InfoRow label="Membre depuis" value={membreDepuis} />
        </View>

        {estAdmin && (
          <Pressable
            style={styles.signOutButton}
            onPress={() => router.push("/admin")}
            accessibilityRole="button"
          >
            <Text style={styles.signOutText}>Administration</Text>
          </Pressable>
        )}

        <Pressable
          style={styles.signOutButton}
          onPress={handleSignOut}
          accessibilityRole="button"
        >
          <Text style={styles.signOutText}>Déconnexion</Text>
        </Pressable>
      </View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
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
  center: { justifyContent: "center", alignItems: "center" },
  content: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    gap: 16,
  },
  back: { fontSize: 16, color: colors.accent, fontFamily: fonts.semibold },
  title: { fontSize: 32, fontFamily: fonts.extrabold, color: colors.text },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: 20,
    gap: 12,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 8,
  },
  avatarText: {
    color: colors.background,
    fontSize: 32,
    fontFamily: fonts.extrabold,
  },
  row: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    gap: 2,
  },
  label: { fontSize: 13, color: colors.accent, fontFamily: fonts.semibold },
  value: { fontSize: 16, color: colors.text, fontFamily: fonts.regular },
  signOutButton: {
    alignSelf: "center",
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.pill,
    paddingVertical: 8,
    paddingHorizontal: 18,
    marginTop: 8,
  },
  signOutText: { color: colors.error, fontSize: 14, fontFamily: fonts.bold },
});
