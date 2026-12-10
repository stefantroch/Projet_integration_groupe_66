import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Switch,
} from "react-native";
import { Redirect, router } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { getApi } from "@/lib/api";
import { colors, fonts, radius } from "@/constants/theme";
import { useAccessibilite } from "@/lib/accessibilite";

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
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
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

        <SectionAccessibilite />
        <SectionPseudo pseudoActuel={user.name} />
        <SectionMotDePasse />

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
    </ScrollView>
  );
}

// Réglages d'accessibilité, gardés sur l'appareil
function SectionAccessibilite() {
  const { daltonien, animationsReduites, couleurs, modifier } = useAccessibilite();
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        Accessibilité
      </Text>
      <LigneReglage
        titre="Mode daltonien"
        description="Bonnes et mauvaises réponses en bleu et orange au lieu de vert et rouge."
        valeur={daltonien}
        onChange={(v) => modifier({ daltonien: v })}
      />
      {/* Aperçu des deux couleurs utilisées, avec leur icône */}
      <View style={styles.apercu} accessible accessibilityLabel="Aperçu des couleurs">
        <Text style={[styles.apercuTexte, { color: couleurs.succes }]}>✓ Juste</Text>
        <Text style={[styles.apercuTexte, { color: couleurs.erreur }]}>✗ Faux</Text>
      </View>
      <LigneReglage
        titre="Réduire les animations"
        description="Pas de confettis ni de fondus. Activé aussi si ton téléphone le demande."
        valeur={animationsReduites}
        onChange={(v) => modifier({ animationsReduites: v })}
      />
    </View>
  );
}

function LigneReglage({
  titre,
  description,
  valeur,
  onChange,
}: {
  titre: string;
  description: string;
  valeur: boolean;
  onChange: (valeur: boolean) => void;
}) {
  return (
    <Pressable
      style={styles.reglage}
      onPress={() => onChange(!valeur)}
      accessibilityRole="switch"
      accessibilityLabel={titre}
      accessibilityHint={description}
      accessibilityState={{ checked: valeur }}
    >
      <View style={styles.reglageTextes}>
        <Text style={styles.value}>{titre}</Text>
        <Text style={styles.reglageDescription}>{description}</Text>
      </View>
      {/* L'interrupteur est décoratif : toute la ligne est cliquable et annoncée */}
      <Switch
        value={valeur}
        onValueChange={onChange}
        trackColor={{ false: colors.border, true: colors.accent }}
        thumbColor={colors.text}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
    </Pressable>
  );
}

// Changement de pseudo (le pseudo est stocké dans le champ `name` de Better Auth)
function SectionPseudo({ pseudoActuel }: { pseudoActuel: string }) {
  const [nouveau, setNouveau] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);

  const enregistrer = async () => {
    setMessage(null);
    const valeur = nouveau.trim();
    if (!valeur) {
      setMessage({ ok: false, texte: "Entre un pseudo" });
      return;
    }
    if (valeur === pseudoActuel) {
      setMessage({ ok: false, texte: "C'est déjà ton pseudo" });
      return;
    }
    setEnCours(true);
    const { error } = await authClient.updateUser({ name: valeur });
    setEnCours(false);
    if (error) {
      setMessage({ ok: false, texte: error.message ?? "Modification impossible" });
      return;
    }
    setNouveau("");
    setMessage({ ok: true, texte: "Pseudo modifié" });
  };

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Changer de pseudo</Text>
      <TextInput
        placeholder="Nouveau pseudo"
        placeholderTextColor={colors.textMuted}
        value={nouveau}
        onChangeText={setNouveau}
        autoCapitalize="none"
        style={styles.input}
      />
      {message && (
        <Text style={message.ok ? styles.ok : styles.error}>{message.texte}</Text>
      )}
      <Pressable
        style={[styles.button, enCours && styles.buttonDesactive]}
        onPress={enregistrer}
        disabled={enCours}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>{enCours ? "Enregistrement…" : "Enregistrer le pseudo"}</Text>
      </Pressable>
    </View>
  );
}

// Changement de mot de passe : Better Auth vérifie l'ancien mot de passe côté serveur
function SectionMotDePasse() {
  const [actuel, setActuel] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);

  const enregistrer = async () => {
    setMessage(null);
    if (!actuel) {
      setMessage({ ok: false, texte: "Entre ton mot de passe actuel" });
      return;
    }
    if (nouveau.length < 8) {
      setMessage({ ok: false, texte: "Le nouveau mot de passe doit contenir au moins 8 caractères" });
      return;
    }
    if (nouveau !== confirmation) {
      setMessage({ ok: false, texte: "Les mots de passe ne correspondent pas" });
      return;
    }
    setEnCours(true);
    const { error } = await authClient.changePassword({
      currentPassword: actuel,
      newPassword: nouveau,
    });
    setEnCours(false);
    if (error) {
      setMessage({ ok: false, texte: error.message ?? "Modification impossible" });
      return;
    }
    setActuel("");
    setNouveau("");
    setConfirmation("");
    setMessage({ ok: true, texte: "Mot de passe modifié" });
  };

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Changer de mot de passe</Text>
      <TextInput
        placeholder="Mot de passe actuel"
        placeholderTextColor={colors.textMuted}
        value={actuel}
        onChangeText={setActuel}
        secureTextEntry
        style={styles.input}
      />
      <TextInput
        placeholder="Nouveau mot de passe"
        placeholderTextColor={colors.textMuted}
        value={nouveau}
        onChangeText={setNouveau}
        secureTextEntry
        style={styles.input}
      />
      <TextInput
        placeholder="Confirmer le nouveau mot de passe"
        placeholderTextColor={colors.textMuted}
        value={confirmation}
        onChangeText={setConfirmation}
        secureTextEntry
        style={styles.input}
      />
      {message && (
        <Text style={message.ok ? styles.ok : styles.error}>{message.texte}</Text>
      )}
      <Pressable
        style={[styles.button, enCours && styles.buttonDesactive]}
        onPress={enregistrer}
        disabled={enCours}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>{enCours ? "Enregistrement…" : "Enregistrer le mot de passe"}</Text>
      </Pressable>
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
  },
  scroll: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 48,
  },
  center: { justifyContent: "center", alignItems: "center", padding: 24 },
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
  sectionTitle: { fontSize: 18, fontFamily: fonts.bold, color: colors.text },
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
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    color: colors.text,
    fontFamily: fonts.regular,
  },
  button: {
    backgroundColor: colors.accent,
    padding: 14,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  buttonDesactive: { opacity: 0.6 },
  buttonText: { color: colors.background, fontSize: 16, fontFamily: fonts.bold },
  reglage: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 48,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  reglageTextes: { flex: 1, gap: 2 },
  reglageDescription: { fontSize: 13, color: colors.textMuted, fontFamily: fonts.regular },
  apercu: { flexDirection: "row", gap: 24, paddingLeft: 4 },
  apercuTexte: { fontSize: 15, fontFamily: fonts.bold },
  error: { color: colors.error, fontFamily: fonts.regular },
  ok: { color: colors.accent, fontFamily: fonts.semibold },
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
