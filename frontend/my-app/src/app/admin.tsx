import { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Redirect, router, useFocusEffect } from "expo-router";
import { colors, fonts, radius } from "@/constants/theme";
import { authClient } from "@/lib/auth-client";
import { API_URL, getApi } from "@/lib/api";

// Réponse de GET /api/admin/utilisateurs
type Profil = {
  idUtilisateur: number;
  pseudo: string;
  email: string;
  role: "admin" | "user";
  nbCaptures: number;
  nbAnimauxDebloques: number;
};

// Appel POST / DELETE vers l'API (même session que getApi)
async function appelerApi(path: string, method: "POST" | "DELETE"): Promise<void> {
  const { error } = await authClient.$fetch(path, {
    method,
    baseURL: `${API_URL}/api`,
  });
  if (error) {
    throw new Error(error.message ?? `Erreur ${error.status ?? ""}`.trim());
  }
}

export default function AdminScreen() {
  const { data: session, isPending } = authClient.useSession();
  const [profils, setProfils] = useState<Profil[]>([]);
  const [loading, setLoading] = useState(true);
  const [interdit, setInterdit] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProfils(await getApi<Profil[]>("/admin/utilisateurs"));
      setInterdit(false);
    } catch (e) {
      // 403 = pas administrateur côté serveur
      const message = e instanceof Error ? e.message : "";
      if (message.includes("403")) setInterdit(true);
      else setError(message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (session) charger();
    }, [session, charger]),
  );

  if (isPending) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (!session) return <Redirect href="/" />;

  const monEmail = session.user.email?.toLowerCase();

  const supprimer = (profil: Profil) => {
    Alert.alert(
      "Supprimer le profil",
      `Supprimer ${profil.pseudo} (${profil.email}) et toutes ses captures ? Action irréversible.`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            try {
              await appelerApi(`/admin/utilisateurs/${profil.idUtilisateur}`, "DELETE");
              await charger();
            } catch (e) {
              Alert.alert("Erreur", e instanceof Error ? e.message : "Suppression impossible");
            }
          },
        },
      ],
    );
  };

  const debloquerTout = async () => {
    try {
      await appelerApi("/admin/debloquer-tout", "POST");
      Alert.alert("Terminé", "Tous les animaux et badges sont débloqués pour ton compte.");
    } catch (e) {
      Alert.alert("Erreur", e instanceof Error ? e.message : "Action impossible");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()} accessibilityRole="button">
        <Text style={styles.back}>‹ Retour</Text>
      </Pressable>

      <Text style={styles.title}>Administration</Text>

      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} />
      ) : interdit ? (
        <Text style={styles.subtitle}>Cet écran est réservé aux administrateurs.</Text>
      ) : error ? (
        <Text style={styles.subtitle}>Impossible de charger les profils ({error}).</Text>
      ) : (
        <>
          <Pressable style={styles.bouton} onPress={debloquerTout} accessibilityRole="button">
            <Text style={styles.boutonTexte}>Débloquer tous les animaux et badges pour moi</Text>
          </Pressable>

          <Text style={styles.sectionTitle}>Profils ({profils.length})</Text>

          {profils.map((profil) => {
            const estMoi = profil.email.toLowerCase() === monEmail;
            const protege = estMoi || profil.role === "admin";
            return (
              <View key={profil.idUtilisateur} style={styles.card}>
                <View style={styles.ligne}>
                  <Text style={styles.pseudo}>{profil.pseudo}</Text>
                  {profil.role === "admin" && <Text style={styles.badge}>admin</Text>}
                </View>
                <Text style={styles.email}>{profil.email}</Text>
                <Text style={styles.stats}>
                  {profil.nbAnimauxDebloques} animaux débloqués · {profil.nbCaptures} captures
                </Text>
                {!protege && (
                  <Pressable
                    style={styles.supprimer}
                    onPress={() => supprimer(profil)}
                    accessibilityRole="button"
                  >
                    <Text style={styles.supprimerTexte}>Supprimer</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { justifyContent: "center", alignItems: "center" },
  content: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: 24,
    paddingTop: 60,
    paddingBottom: 48,
    gap: 12,
  },
  back: { fontSize: 16, color: colors.accent, fontFamily: fonts.semibold },
  title: { fontSize: 32, fontFamily: fonts.extrabold, color: colors.text },
  subtitle: { fontSize: 16, fontFamily: fonts.regular, color: colors.textMuted },
  sectionTitle: { fontSize: 20, fontFamily: fonts.bold, color: colors.text, marginTop: 8 },
  bouton: {
    backgroundColor: colors.accent,
    borderRadius: radius.tabActive,
    padding: 14,
    alignItems: "center",
  },
  boutonTexte: { color: colors.background, fontFamily: fonts.bold, fontSize: 15 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: 14,
    gap: 4,
  },
  ligne: { flexDirection: "row", alignItems: "center", gap: 8 },
  pseudo: { fontSize: 18, fontFamily: fonts.bold, color: colors.text },
  badge: { fontSize: 12, fontFamily: fonts.semibold, color: colors.accent },
  email: { fontSize: 14, fontFamily: fonts.regular, color: colors.textMuted },
  stats: { fontSize: 14, fontFamily: fonts.regular, color: colors.textSoft },
  supprimer: {
    alignSelf: "flex-start",
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radius.tabActive,
    borderWidth: 1,
    borderColor: colors.border,
  },
  supprimerTexte: { color: "#C0392B", fontFamily: fonts.semibold },
});
