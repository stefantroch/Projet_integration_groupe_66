import { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  Modal,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import Constants from "expo-constants";
import { colors, fonts, radius } from "@/constants/theme";
import { authClient } from "@/lib/auth-client";
import { photoAnimal } from "@/lib/photos";
import { habitatDe } from "@/lib/habitats";

const devHost = Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";
const API_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (Platform.OS === "web" ? "http://localhost:3000" : `http://${devHost}:3000`);

// Réponse de GET /api/animaux/collection
// (tous les animaux, avec `debloque` selon l'utilisateur connecté)
// `debloque` = une ligne existe dans AnimalDebloque pour l'utilisateur connecté.
type Animal = {
  idAnimal: number;
  nom: string;
  famille: string;
  habitat: string;
  alimentation: string;
  description: string;
  imageFiche: string; // URL, ou vide / autre chose tant qu'il n'y a pas d'image
  debloque: boolean;
};

// Photo de l'animal (lien Cloudinary par nom, sinon image de la base) ; null => placeholder.
const imageAnimal = (animal: { nom: string; imageFiche: string }) => photoAnimal(animal.nom, animal.imageFiche);

// true  => les animaux non débloqués affichent "???"
// false => le nom reste visible mais grisé
const HIDE_LOCKED_NAMES = false;

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

async function getApi<T>(path: string): Promise<T> {
  const { data, error } = await authClient.$fetch<T>(path, {
    method: "GET",
    baseURL: `${API_URL}/api`,
  });
  if (error || !data) {
    throw new Error(`Erreur ${error?.status ?? ""}`.trim());
  }
  return data;
}

export default function CollectionScreen() {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Animal | null>(null);
  // Id de l'animal à ouvrir automatiquement (venant de la capture)
  const { animalId } = useLocalSearchParams<{ animalId?: string }>();
  const ficheOuverte = useRef<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let actif = true;
      setLoading(true);
      setError(null);
      (async () => {
        try {
          const list = await getApi<Animal[]>("/animaux");
          // Ordre de l'id (comme un Pokédex)
          if (actif) {
            const triees = [...list].sort((a, b) => a.idAnimal - b.idAnimal);
            setAnimals(triees);
            // Ouverture automatique de la fiche après une capture (une seule fois)
            if (animalId && ficheOuverte.current !== animalId) {
              const cible = triees.find((a) => String(a.idAnimal) === animalId);
              if (cible) setSelected(cible);
              ficheOuverte.current = animalId;
            }
          }
        } catch (e) {
          if (actif)
            setError(e instanceof Error ? e.message : "Erreur de chargement");
        } finally {
          if (actif) setLoading(false);
        }
      })();
      return () => {
        actif = false;
      };
    }, [animalId]),
  );

  const unlockedCount = animals.filter((a) => a.debloque).length;
  const total = animals.length;

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={[styles.container, { justifyContent: "center", padding: 24 }]}
      >
        <Text style={styles.subtitle}>
          Impossible de charger ta collection ({error}).
        </Text>
        <Pressable
        onPress={() => router.back()}
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
          <Text style={styles.back}>← Retour</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable
        onPress={() => router.back()}
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
        <Text style={styles.back}>← Retour</Text>
      </Pressable>

      <Text style={styles.title}>Ma collection</Text>
      <Text style={styles.subtitle}>
        Capture des animaux pour les débloquer.
      </Text>

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryCount}>
            {unlockedCount} / {total}
          </Text>
          <Text style={styles.summaryLabel}>animaux débloqués</Text>
        </View>
        <View style={styles.summaryTrack}>
          <View
            style={[
              styles.summaryFill,
              { width: `${total ? clamp(unlockedCount / total) * 100 : 0}%` },
            ]}
          />
        </View>
      </View>

      {total === 0 ? (
        <Text style={styles.empty}>
          Aucun animal disponible pour le moment.
        </Text>
      ) : (
        <View style={styles.grid}>
          {animals.map((animal) => (
            <Pressable
              key={animal.idAnimal}
              style={({ pressed }) => [
                styles.card,
                !animal.debloque && styles.cardLocked,
                pressed && animal.debloque && { opacity: 0.7 },
              ]}
              disabled={!animal.debloque}
              onPress={() => setSelected(animal)}
              accessibilityRole={animal.debloque ? "button" : undefined}
              accessibilityLabel={`${animal.nom}, ${animal.debloque ? "débloqué" : "non débloqué"}`}
            >
              <View style={styles.imageWrapper}>
                {imageAnimal(animal) ? (
                  <Image
                    source={{ uri: imageAnimal(animal) ?? "" }}
                    style={[
                      styles.image,
                      !animal.debloque && styles.imageLocked,
                    ]}
                    resizeMode="contain"
                  />
                ) : (
                  <Text
                    style={[
                      styles.placeholder,
                      !animal.debloque && styles.imageLocked,
                    ]}
                  >
                    {animal.debloque ? "🐾" : "❔"}
                  </Text>
                )}
              </View>

              <Text
                style={[styles.name, !animal.debloque && styles.nameLocked]}
                numberOfLines={1}
              >
                {`#${String(animal.idAnimal).padStart(3, "0")} `}
                {!animal.debloque && HIDE_LOCKED_NAMES ? "???" : animal.nom}
              </Text>

              <View
                style={[
                  styles.pill,
                  animal.debloque ? styles.pillUnlocked : styles.pillLocked,
                ]}
              >
                <Text
                  style={
                    animal.debloque
                      ? styles.pillUnlockedText
                      : styles.pillLockedText
                  }
                >
                  {animal.debloque ? "Débloqué" : "À débloquer"}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}

      <Modal
        visible={selected !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}
      >
        <Pressable style={styles.overlay} onPress={() => setSelected(null)}>
          {selected && (
            <Pressable style={styles.sheet} onPress={() => {}} accessibilityViewIsModal>
              <ScrollView
                style={styles.sheetScroll}
                contentContainerStyle={styles.sheetContent}
                showsVerticalScrollIndicator
                nestedScrollEnabled
              >
                <View style={styles.sheetImageWrapper}>
                  {imageAnimal(selected) ? (
                    <Image
                      source={{ uri: imageAnimal(selected) ?? "" }}
                      style={styles.image}
                      resizeMode="contain"
                      accessible
                      accessibilityRole="image"
                      accessibilityLabel={`Photo : ${selected.nom}`}
                    />
                  ) : (
                    <Text style={styles.sheetPlaceholder}>🐾</Text>
                  )}
                </View>

                <Text style={styles.sheetTitle}>{selected.nom}</Text>

                {[
                  { label: "Famille", value: selected.famille },
                  { label: "Habitat", value: habitatDe(selected.nom) },
                  { label: "Alimentation", value: selected.alimentation },
                ].map((fact) => (
                  <View key={fact.label} style={styles.factRow}>
                    <Text style={styles.factLabel}>{fact.label}</Text>
                    <Text style={styles.factValue}>{fact.value}</Text>
                  </View>
                ))}

                <Text style={styles.factLabel}>Description</Text>
                <Text style={styles.sheetDescription}>{selected.description}</Text>
              </ScrollView>

              <Pressable
                style={styles.closeButton}
                onPress={() => setSelected(null)}
                accessibilityRole="button"
              >
                <Text style={styles.closeText}>Fermer</Text>
              </Pressable>
            </Pressable>
          )}
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: 24,
    paddingTop: 56,
    paddingBottom: 48,
    gap: 8,
  },
  backButton: { alignSelf: "flex-start", paddingVertical: 12 },
  back: { color: colors.accent, fontSize: 16, fontFamily: fonts.semibold },
  title: { fontSize: 32, fontFamily: fonts.extrabold, color: colors.text },
  subtitle: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: colors.textMuted,
    marginBottom: 12,
  },
  empty: { fontSize: 14, fontFamily: fonts.regular, color: colors.textMuted, marginTop: 16 },

  summary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 16,
  },
  summaryRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  summaryCount: { fontSize: 36, fontFamily: fonts.extrabold, color: colors.accent },
  summaryLabel: { fontSize: 16, fontFamily: fonts.semibold, color: colors.textSoft },
  summaryTrack: {
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.surfaceActive,
    overflow: "hidden",
  },
  summaryFill: {
    height: "100%",
    backgroundColor: colors.accent,
    borderRadius: 6,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 16,
  },
  card: {
    width: "48%",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: 12,
  },
  cardLocked: { backgroundColor: colors.surfaceAlt },

  imageWrapper: {
    width: "100%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  image: { width: "100%", height: "100%" },
  imageLocked: { opacity: 0.35 },
  placeholder: { fontSize: 56 },

  name: { fontSize: 16, fontFamily: fonts.bold, color: colors.text },
  nameLocked: { color: colors.textMuted },

  pill: {
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  pillUnlocked: { backgroundColor: colors.accent },
  pillUnlockedText: { color: colors.background, fontSize: 12, fontFamily: fonts.bold },
  pillLocked: { backgroundColor: colors.surfaceActive },
  pillLockedText: { color: colors.textMuted, fontSize: 12, fontFamily: fonts.bold },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  sheet: {
    width: "100%",
    maxWidth: 500,
    maxHeight: "85%",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: 16,
    gap: 12,
  },
  sheetScroll: { flexShrink: 1 },
  sheetContent: { gap: 10 },
  sheetImageWrapper: {
    width: "100%",
    aspectRatio: 1.4,
    backgroundColor: colors.surface,
    borderRadius: radius.cardImage,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  sheetPlaceholder: { fontSize: 72 },
  sheetTitle: { fontSize: 28, fontFamily: fonts.extrabold, color: colors.text },
  factRow: { gap: 2 },
  factLabel: {
    fontSize: 12,
    fontFamily: fonts.bold,
    color: colors.textMuted,
    textTransform: "uppercase",
  },
  factValue: { fontSize: 16, fontFamily: fonts.regular, color: colors.textSoft },
  sheetDescription: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: colors.text,
    lineHeight: 24,
  },
  closeButton: {
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingVertical: 12,
    alignItems: "center",
  },
  closeText: { color: colors.background, fontSize: 16, fontFamily: fonts.bold },
});
