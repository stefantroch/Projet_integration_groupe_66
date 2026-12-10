import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  Platform,
  ScrollView,
  ActivityIndicator,
  Modal,
  Animated,
  Easing,
  useWindowDimensions,
} from "react-native";
import { router } from "expo-router";
import { File as ExpoFile } from "expo-file-system";
import { fetch } from "expo/fetch";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { API_URL, authClient } from "@/lib/auth-client";
import { photoAnimal } from "@/lib/photos";
import { colors, fonts, radius } from "@/constants/theme";
import { useAccessibilite } from "@/lib/accessibilite";

type ResultatCapture = {
  statut: "reconnu" | "incertain" | "inconnu";
  prediction: { species: string; score: number };
  animal: { idAnimal: number; nom: string } | null;
  nouveauDeblocage: boolean;
  dejaDebloque: boolean;
  limiteAtteinte?: boolean;
};

// Green-IT : le modèle n'analyse qu'une image de 224 px. On envoie donc au plus 1024 px
// de côté au lieu de la pleine résolution (plusieurs Mo) : moins de données envoyées et stockées.
const COTE_MAX = 1024;

async function reduirePhoto(photo: ImagePicker.ImagePickerAsset): Promise<string | null> {
  if (!photo.width || !photo.height || Math.max(photo.width, photo.height) <= COTE_MAX) return null;
  try {
    const contexte = ImageManipulator.manipulate(photo.uri);
    contexte.resize(photo.width >= photo.height ? { width: COTE_MAX } : { height: COTE_MAX });
    const image = await contexte.renderAsync();
    const resultat = await image.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
    return resultat.uri;
  } catch {
    // Réduction impossible : on envoie la photo d'origine
    return null;
  }
}

// Animal affiché dans la popup de félicitations
type Celebration = { idAnimal: number; nom: string; imageFiche: string };

// Va chercher la fiche de l'animal dans la base (pour récupérer son image)
async function chargerFicheAnimal(idAnimal: number): Promise<{ imageFiche: string } | null> {
  try {
    const { data, error } = await authClient.$fetch<{ imageFiche: string }>(
      `/animaux/${idAnimal}`,
      { method: "GET", baseURL: `${API_URL}/api` },
    );
    return error || !data ? null : data;
  } catch {
    return null;
  }
}

const COULEURS_CONFETTIS = ["#F5C451", "#7FB2FF", "#FF6F61", "#6FD08C", "#E0A3FF", "#FFFFFF"];

// Pluie de confettis animée (Animated de React Native, sans librairie)
function Confettis() {
  const { width, height } = useWindowDimensions();
  const [morceaux] = useState(() =>
    Array.from({ length: 45 }, () => ({
      x: Math.random(),
      delai: Math.random() * 500,
      duree: 2200 + Math.random() * 1000,
      couleur: COULEURS_CONFETTIS[Math.floor(Math.random() * COULEURS_CONFETTIS.length)],
      taille: 6 + Math.random() * 6,
      tour: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 360),
      valeur: new Animated.Value(0),
    })),
  );

  useEffect(() => {
    const groupe = Animated.parallel(
      morceaux.map((m) =>
        Animated.timing(m.valeur, {
          toValue: 1,
          duration: m.duree,
          delay: m.delai,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ),
    );
    groupe.start();
    return () => groupe.stop();
  }, [morceaux]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {morceaux.map((m, i) => (
        <Animated.View
          key={i}
          style={{
            position: "absolute",
            left: m.x * width,
            top: 0,
            width: m.taille,
            height: m.taille * 1.6,
            backgroundColor: m.couleur,
            borderRadius: 2,
            transform: [
              {
                translateY: m.valeur.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-40, height + 40],
                }),
              },
              {
                rotate: m.valeur.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0deg", `${m.tour}deg`],
                }),
              },
            ],
          }}
        />
      ))}
    </View>
  );
}

export default function CaptureScreen() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [resultat, setResultat] = useState<ResultatCapture | null>(null);
  const [analyseEnCours, setAnalyseEnCours] = useState(false);
  const verrou = useRef(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const { couleurs, reduireAnimations } = useAccessibilite();

  // Pas de redirection automatique (WCAG 2.2.1) : l'utilisateur choisit quand continuer
  const voirDansCollection = () => {
    if (!celebration) return;
    const idAnimal = celebration.idAnimal;
    setCelebration(null);
    router.push({ pathname: "/collection", params: { animalId: String(idAnimal) } });
  };

  const takePhoto = async () => {
    setErrorMessage("");

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setErrorMessage("Autorise l'accès à la caméra pour capturer un animal.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
      setPhoto(result.assets[0]);
      setResultat(null);
    }
  };

  const pickImage = async () => {
    setErrorMessage("");

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setErrorMessage("Autorise l'accès à la galerie pour importer une image.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
      setPhoto(result.assets[0]);
      setResultat(null);
    }
  };

  const analyserPhoto = async () => {
    if (!photo || verrou.current || resultat) return;
    verrou.current = true;
    setAnalyseEnCours(true);
    setErrorMessage("");
    const controleur = new AbortController();
    const delai = setTimeout(() => controleur.abort(), 45_000);
    try {
      const formulaire = new FormData();
      const uriReduite = await reduirePhoto(photo);
      if (Platform.OS === "web") {
        const fichier = uriReduite
          ? await (await fetch(uriReduite)).blob()
          : (photo.file ?? (await (await fetch(photo.uri)).blob()));
        formulaire.append("image", fichier, uriReduite ? "photo.jpg" : (photo.fileName ?? "photo.jpg"));
      } else {
        // Expo 58 attend un fichier lisible (bytes), pas un simple objet URI.
        formulaire.append("image", new ExpoFile(uriReduite ?? photo.uri));
      }
      const cookie =
        Platform.OS !== "web" ? await authClient.getCookie() : undefined;
      const reponse = await fetch(`${API_URL}/api/photos`, {
        method: "POST",
        credentials: "include",
        headers: cookie ? { Cookie: cookie } : undefined,
        body: formulaire,
        signal: controleur.signal,
      });
      if (reponse.status === 401)
        throw new Error("Connecte-toi pour enregistrer une capture.");
      if (!reponse.ok) {
        const erreur = await reponse.json().catch(() => null);
        throw new Error(
          typeof erreur?.message === "string"
            ? erreur.message
            : "L’analyse a échoué. Réessaie.",
        );
      }
      const donnees: ResultatCapture = await reponse.json();
      setResultat(donnees);
      // Nouvel animal débloqué : popup de félicitations puis redirection vers sa fiche
      if (donnees.statut === "reconnu" && donnees.nouveauDeblocage && donnees.animal) {
        const fiche = await chargerFicheAnimal(donnees.animal.idAnimal);
        setCelebration({
          idAnimal: donnees.animal.idAnimal,
          nom: donnees.animal.nom,
          imageFiche: fiche?.imageFiche ?? "",
        });
      }
    } catch (erreur) {
      setErrorMessage(
        erreur instanceof Error
          ? erreur.message
          : "Impossible de joindre le serveur.",
      );
    } finally {
      clearTimeout(delai);
      verrou.current = false;
      setAnalyseEnCours(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Pressable
        onPress={() => router.back()}
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
        <Text style={styles.back}>← Retour</Text>
      </Pressable>

      <Text style={styles.title}>Capturer</Text>

      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          style={styles.preview}
          accessible
          accessibilityRole="image"
          accessibilityLabel="Photo à analyser"
        />
      ) : (
        <View style={[styles.preview, styles.placeholder]}>
          <Text style={styles.previewText}>Aucune photo</Text>
        </View>
      )}

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

      <Pressable
        disabled={analyseEnCours}
        onPress={takePhoto}
        accessibilityRole="button"
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.buttonText}>
          {photoUri ? "Reprendre une photo" : "Prendre une photo"}
        </Text>
      </Pressable>

      <Pressable
        disabled={analyseEnCours}
        onPress={pickImage}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          styles.secondaryButton,
          pressed && { opacity: 0.6 },
        ]}
      >
        <Text style={[styles.buttonText, styles.secondaryButtonText]}>
          Importer une image
        </Text>
      </Pressable>
      {photo && !resultat ? (
        <Pressable
          disabled={analyseEnCours}
          onPress={analyserPhoto}
          accessibilityRole="button"
          accessibilityLabel={analyseEnCours ? "Analyse en cours" : "Reconnaître l’animal"}
          accessibilityState={{ busy: analyseEnCours, disabled: analyseEnCours }}
          style={[styles.button, analyseEnCours && { opacity: 0.6 }]}
        >
          {analyseEnCours ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <Text style={styles.buttonText}>Reconnaître l’animal</Text>
          )}
        </Pressable>
      ) : null}
      {resultat?.statut === "reconnu" ? (
        <Pressable
          onPress={() => router.push("/collection")}
          accessibilityRole="button"
          style={[styles.button, styles.secondaryButton]}
        >
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>
            Voir ma collection
          </Text>
        </Pressable>
      ) : null}
      {resultat ? (
        <View accessibilityLiveRegion="polite">
          {/* Icône + texte + couleur : le résultat ne repose jamais sur la couleur seule */}
          <Text
            style={[
              styles.resultat,
              { color: resultat.statut === "reconnu" ? couleurs.succes : couleurs.erreur },
            ]}
          >
            {resultat.statut === "reconnu"
              ? `✓ ${resultat.animal?.nom} — ${
                  resultat.nouveauDeblocage
                    ? "Nouvel animal débloqué !"
                    : resultat.limiteAtteinte
                      ? "Déjà dans ta collection. Tu as déjà 5 photos de cet animal : celle-ci n’est pas gardée."
                      : "Déjà débloqué, nouvelle capture enregistrée."
                }`
              : resultat.statut === "incertain"
                ? "✗ Photo trop incertaine. Reprends une photo plus nette de l’animal."
                : "✗ Cette espèce n’est pas encore disponible dans la collection."}
          </Text>
          <Text style={styles.previewText}>
            Score du modèle : {Math.round(resultat.prediction.score * 100)} %
          </Text>
        </View>
      ) : null}
      {celebration ? (
        <Modal
          visible
          transparent
          animationType={reduireAnimations ? "none" : "fade"}
          onRequestClose={() => setCelebration(null)}
        >
          <View style={styles.celebrationFond}>
            {/* Confettis coupés si l'utilisateur a demandé moins d'animations (WCAG 2.3.3) */}
            {reduireAnimations ? null : <Confettis />}
            <View style={styles.celebrationCarte} accessibilityViewIsModal>
              <Text style={styles.celebrationTitre}>Félicitations !</Text>
              <Text style={styles.celebrationSousTitre}>Nouvelle capture</Text>
              {photoAnimal(celebration.nom, celebration.imageFiche) ? (
                <Image
                  source={{ uri: photoAnimal(celebration.nom, celebration.imageFiche) ?? "" }}
                  style={styles.celebrationImage}
                  resizeMode="contain"
                  accessible
                  accessibilityRole="image"
                  accessibilityLabel={`Photo : ${celebration.nom}`}
                />
              ) : (
                <Text style={styles.celebrationEmoji}>🐾</Text>
              )}
              <Text style={styles.celebrationNom}>{celebration.nom}</Text>
              <Pressable
                onPress={voirDansCollection}
                style={({ pressed }) => [styles.button, pressed && { opacity: 0.6 }]}
                accessibilityRole="button"
              >
                <Text style={styles.buttonText}>Voir dans ma collection</Text>
              </Pressable>
              <Pressable
                onPress={() => setCelebration(null)}
                style={styles.boutonFermer}
                accessibilityRole="button"
              >
                <Text style={styles.back}>Fermer</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    padding: 24,
    gap: 20,
  },
  backButton: { alignSelf: "flex-start", paddingVertical: 12 },
  boutonFermer: { paddingVertical: 12, paddingHorizontal: 24 },
  back: { color: colors.accent, fontSize: 16, fontFamily: fonts.semibold },
  title: {
    fontSize: 32,
    fontFamily: fonts.extrabold,
    color: colors.text,
    textAlign: "center",
  },
  preview: {
    width: "100%",
    maxWidth: 400,
    aspectRatio: 4 / 3,
    alignSelf: "center",
    borderRadius: radius.card,
  },
  placeholder: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  previewText: { color: colors.textMuted, fontFamily: fonts.regular },
  resultat: {
    color: colors.accent,
    fontSize: 18,
    fontFamily: fonts.semibold,
    textAlign: "center",
    marginBottom: 8,
  },
  error: { color: colors.error, textAlign: "center", fontFamily: fonts.regular },
  button: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
    backgroundColor: colors.accent,
    padding: 16,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  buttonText: { color: colors.background, fontSize: 16, fontFamily: fonts.bold },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  secondaryButtonText: { color: colors.accent },

  celebrationFond: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  celebrationCarte: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: radius.card,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  celebrationTitre: {
    fontSize: 28,
    fontFamily: fonts.extrabold,
    color: colors.accent,
    textAlign: "center",
  },
  celebrationSousTitre: { fontSize: 16, fontFamily: fonts.semibold, color: colors.textSoft },
  celebrationImage: {
    width: 200,
    height: 200,
    borderRadius: radius.cardImage,
    backgroundColor: colors.surfaceActive,
  },
  celebrationEmoji: { fontSize: 96 },
  celebrationNom: {
    fontSize: 22,
    fontFamily: fonts.bold,
    color: colors.text,
    textAlign: "center",
  },
});