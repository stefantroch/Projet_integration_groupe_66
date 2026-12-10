// Réglages d'accessibilité de l'app : mode daltonien et réduction des animations.
// Ils sont gardés sur l'appareil (SecureStore sur téléphone, localStorage sur le web).
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

type Reglages = { daltonien: boolean; animationsReduites: boolean };

const CLE = "capturama.accessibilite";
const PAR_DEFAUT: Reglages = { daltonien: false, animationsReduites: false };

// Couleurs « juste / faux ». En mode daltonien : bleu et orange (palette Okabe-Ito),
// que l'on distingue quel que soit le type de daltonisme, au lieu de vert et rouge.
const COULEURS = {
  normal: { succes: "#6FD08C", erreur: "#FF6F61" },
  daltonien: { succes: "#56B4E9", erreur: "#E69F00" },
};

async function lire(): Promise<Reglages> {
  try {
    const texte =
      Platform.OS === "web" ? globalThis.localStorage?.getItem(CLE) : await SecureStore.getItemAsync(CLE);
    return texte ? { ...PAR_DEFAUT, ...JSON.parse(texte) } : PAR_DEFAUT;
  } catch {
    return PAR_DEFAUT;
  }
}

async function ecrire(reglages: Reglages) {
  const texte = JSON.stringify(reglages);
  try {
    if (Platform.OS === "web") globalThis.localStorage?.setItem(CLE, texte);
    else await SecureStore.setItemAsync(CLE, texte);
  } catch {
    // Réglage non sauvegardé : il reste actif jusqu'à la fermeture de l'app
  }
}

type Contexte = Reglages & {
  // Vrai si l'utilisateur l'a demandé dans l'app OU dans les réglages du téléphone
  reduireAnimations: boolean;
  couleurs: { succes: string; erreur: string };
  modifier: (changement: Partial<Reglages>) => void;
};

const AccessibiliteContext = createContext<Contexte | null>(null);

export function AccessibiliteProvider({ children }: { children: ReactNode }) {
  const [reglages, setReglages] = useState<Reglages>(PAR_DEFAUT);
  const [systemeReduit, setSystemeReduit] = useState(false);

  useEffect(() => {
    lire().then(setReglages);
    AccessibilityInfo.isReduceMotionEnabled().then(setSystemeReduit).catch(() => {});
    const abonnement = AccessibilityInfo.addEventListener("reduceMotionChanged", setSystemeReduit);
    return () => abonnement.remove();
  }, []);

  const modifier = (changement: Partial<Reglages>) => {
    setReglages((actuels) => {
      const nouveaux = { ...actuels, ...changement };
      ecrire(nouveaux);
      return nouveaux;
    });
  };

  return (
    <AccessibiliteContext.Provider
      value={{
        ...reglages,
        reduireAnimations: reglages.animationsReduites || systemeReduit,
        couleurs: reglages.daltonien ? COULEURS.daltonien : COULEURS.normal,
        modifier,
      }}
    >
      {children}
    </AccessibiliteContext.Provider>
  );
}

export function useAccessibilite(): Contexte {
  const contexte = useContext(AccessibiliteContext);
  if (!contexte) throw new Error("useAccessibilite doit être utilisé dans AccessibiliteProvider");
  return contexte;
}
