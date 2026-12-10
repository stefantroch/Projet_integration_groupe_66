import { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { router } from "expo-router";
import * as Speech from "expo-speech";
import { colors, fonts, radius } from "@/constants/theme";
import { useAccessibilite } from "@/lib/accessibilite";

type Niveau = "facile" | "difficile";

type Question = {
  question: string;
  options: string[];
  bonne: number; // index de la bonne réponse dans options
  explication: string;
};

const QUESTIONS: Record<Niveau, Question[]> = {
  facile: [
    {
      question: "Quel félin est le seul à vivre en groupe, appelé une troupe ?",
      options: ["Le tigre", "Le lion", "Le guépard", "Le léopard"],
      bonne: 1,
      explication: "Le lion est le seul félin à vivre en groupe, appelé une troupe.",
    },
    {
      question: "Quel est le plus grand des félins ?",
      options: ["Le lion", "Le léopard", "Le tigre", "Le puma"],
      bonne: 2,
      explication: "Le tigre est le plus grand des félins.",
    },
    {
      question: "Quel animal a un cou de seulement 7 vertèbres, comme le nôtre ?",
      options: ["La girafe", "L’éléphant", "Le zèbre", "Le lion"],
      bonne: 0,
      explication: "Malgré son long cou, la girafe n’a que 7 vertèbres, comme nous.",
    },
    {
      question: "Quel animal possède une trompe ?",
      options: ["Le zèbre", "La girafe", "Le tigre", "L’éléphant d’Afrique"],
      bonne: 3,
      explication: "La trompe de l’éléphant compte environ 40 000 muscles.",
    },
    {
      question: "Dans quel habitat vit le lion ?",
      options: ["La forêt", "La savane", "Le désert", "La montagne"],
      bonne: 1,
      explication: "Le lion vit dans la savane.",
    },
    {
      question: "Dans quel habitat vit le tigre ?",
      options: ["La forêt", "La savane", "Le désert", "La banquise"],
      bonne: 0,
      explication: "Dans l’app, le tigre vit en forêt.",
    },
    {
      question: "Que mange surtout la girafe ?",
      options: ["De la viande", "Des poissons", "Des feuilles d’acacia", "Des fruits de mer"],
      bonne: 2,
      explication: "La girafe est herbivore : elle mange surtout des feuilles d’acacia.",
    },
    {
      question: "Le lion est-il carnivore ou herbivore ?",
      options: ["Herbivore", "Carnivore", "Insectivore", "Végétarien"],
      bonne: 1,
      explication: "Le lion est carnivore : il mange des zèbres, des gnous et des buffles.",
    },
    {
      question: "Comment vit le zèbre des plaines ?",
      options: [
        "Seul toute sa vie",
        "Par couples uniquement",
        "En petits groupes familiaux",
        "En troupeaux de milliers de têtes toute l’année",
      ],
      bonne: 2,
      explication: "Le zèbre vit en petits groupes familiaux.",
    },
    {
      question: "Qui mène le troupeau chez les éléphants ?",
      options: [
        "Le mâle le plus fort",
        "La femelle la plus âgée",
        "Le plus jeune éléphanteau",
        "Un éléphant solitaire",
      ],
      bonne: 1,
      explication: "Le troupeau est mené par la femelle la plus âgée, la matriarche.",
    },
  ],
  difficile: [
    {
      question: "Jusqu’à quelle distance s’entend le rugissement du lion ?",
      options: ["2 km", "4 km", "8 km", "15 km"],
      bonne: 2,
      explication: "Son rugissement s’entend jusqu’à 8 km.",
    },
    {
      question: "Environ combien de muscles compte la trompe de l’éléphant ?",
      options: ["400", "4 000", "40 000", "400 000"],
      bonne: 2,
      explication: "La trompe de l’éléphant compte environ 40 000 muscles.",
    },
    {
      question: "Quelle est la longueur approximative de la langue de la girafe ?",
      options: ["20 cm", "35 cm", "50 cm", "80 cm"],
      bonne: 2,
      explication: "Elle attrape les feuilles d’acacia avec une langue d’environ 50 cm.",
    },
    {
      question: "Quelle taille la girafe peut-elle atteindre ?",
      options: ["3,5 m", "4,5 m", "5,5 m", "6,5 m"],
      bonne: 2,
      explication: "La girafe peut atteindre jusqu’à 5,5 m.",
    },
    {
      question: "Combien de nourriture un éléphant d’Afrique peut-il manger par jour ?",
      options: ["15 kg", "50 kg", "150 kg", "500 kg"],
      bonne: 2,
      explication: "Jusqu’à 150 kg par jour d’herbes, de feuilles, d’écorce et de fruits.",
    },
    {
      question: "À quelle famille appartient la girafe ?",
      options: ["Les Équidés", "Les Giraffidés", "Les Éléphantidés", "Les Félidés"],
      bonne: 1,
      explication: "La girafe appartient à la famille des Giraffidés.",
    },
    {
      question: "Quel animal porte le nom scientifique « Equus quagga » ?",
      options: ["Le zèbre des plaines", "La girafe", "Le lion", "Le tigre"],
      bonne: 0,
      explication: "Equus quagga est le nom scientifique du zèbre des plaines (famille des Équidés).",
    },
    {
      question: "Avec quels animaux le zèbre migre-t-il ?",
      options: ["Les girafes", "Les buffles", "Les gnous", "Les éléphants"],
      bonne: 2,
      explication: "Le zèbre migre avec les gnous.",
    },
    {
      question: "Chez les lions, qui chasse surtout, en groupe ?",
      options: ["Les mâles", "Les lionnes", "Les lionceaux", "Le plus vieux mâle"],
      bonne: 1,
      explication: "Ce sont surtout les lionnes qui chassent, en groupe.",
    },
    {
      question: "Quelles proies chasse le tigre, seul et à l’affût ?",
      options: [
        "Des zèbres et des gnous",
        "Des cerfs et des sangliers",
        "Des poissons et des oiseaux",
        "Des buffles et des girafes",
      ],
      bonne: 1,
      explication: "Le tigre chasse seul, à l’affût : cerfs et sangliers.",
    },
  ],
};

export default function QuizScreen() {
  const [niveau, setNiveau] = useState<Niveau | null>(null);
  const [index, setIndex] = useState(0);
  const [choix, setChoix] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [termine, setTermine] = useState(false);
  // Vert/rouge, ou bleu/orange en mode daltonien
  const { couleurs } = useAccessibilite();

  const questions = niveau ? QUESTIONS[niveau] : [];
  const question = questions[index];

  // Coupe la lecture audio si on quitte l'écran
  useEffect(() => () => {
    Speech.stop();
  }, []);

  // Lecture à voix haute (pour les personnes malvoyantes)
  // Sur le web, attendre l'arrêt de la lecture précédente évite que Chrome ignore la nouvelle
  const lire = async (texte: string) => {
    await Speech.stop();
    Speech.speak(texte, {
      language: "fr-FR",
      onError: (e) => console.warn("Lecture audio impossible :", e),
    });
  };

  const lireQuestion = () => {
    if (!question) return;
    const options = question.options.map((o, i) => `Option ${i + 1} : ${o}.`).join(" ");
    void lire(`${question.question} ${options}`);
  };

  const lireExplication = () => {
    if (!question || choix === null) return;
    const titre = choix === question.bonne ? "Bonne réponse !" : "Raté !";
    void lire(`${titre} ${question.explication}`);
  };

  const demarrer = (n: Niveau) => {
    setNiveau(n);
    setIndex(0);
    setChoix(null);
    setScore(0);
    setTermine(false);
  };

  const retour = () => {
    if (niveau) {
      setNiveau(null);
    } else {
      router.back();
    }
  };

  const repondre = (i: number) => {
    if (choix !== null || !question) return;
    setChoix(i);
    if (i === question.bonne) setScore((s) => s + 1);
  };

  const suivant = () => {
    Speech.stop();
    if (index + 1 >= questions.length) {
      setTermine(true);
    } else {
      setIndex((i) => i + 1);
      setChoix(null);
    }
  };

  const message = () => {
    const total = questions.length;
    if (score === total) return "Parfait, tu es un vrai expert des animaux !";
    if (score >= total * 0.7) return "Très bien joué !";
    if (score >= total * 0.4) return "Pas mal, continue à explorer les fiches.";
    return "Va relire les fiches de la collection et réessaie !";
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Pressable
        onPress={retour}
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
        <Text style={styles.back}>← Retour</Text>
      </Pressable>

      <Text style={styles.title}>Quiz</Text>

      {!niveau ? (
        <>
          <Text style={styles.subtitle}>
            Teste tes connaissances sur les animaux de l’app. Choisis ton niveau :
          </Text>

          <Pressable
            onPress={() => demarrer("facile")}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.buttonText}>Facile · 10 questions</Text>
          </Pressable>

          <Pressable
            onPress={() => demarrer("difficile")}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              styles.secondaryButton,
              pressed && { opacity: 0.6 },
            ]}
          >
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>
              Difficile · 10 questions
            </Text>
          </Pressable>
        </>
      ) : termine ? (
        <>
          <View style={styles.card}>
            <Text style={styles.scoreLabel}>
              Niveau {niveau === "facile" ? "facile" : "difficile"}
            </Text>
            <Text style={styles.score}>
              {score} / {questions.length}
            </Text>
            <Text style={styles.scoreMessage}>{message()}</Text>
          </View>

          <Pressable
            onPress={() => demarrer(niveau)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.buttonText}>Rejouer</Text>
          </Pressable>

          <Pressable
            onPress={() => setNiveau(null)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              styles.secondaryButton,
              pressed && { opacity: 0.6 },
            ]}
          >
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>
              Changer de niveau
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          <View style={styles.progressRow}>
            <Text style={styles.progressText}>
              Question {index + 1} / {questions.length}
            </Text>
            <Text style={styles.progressText}>Score : {score}</Text>
          </View>
          <View
            style={styles.track}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="Progression du quiz"
            accessibilityValue={{ min: 0, max: questions.length, now: index + (choix !== null ? 1 : 0) }}
          >
            <View
              style={[
                styles.fill,
                { width: `${((index + (choix !== null ? 1 : 0)) / questions.length) * 100}%` },
              ]}
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.question}>{question.question}</Text>
          </View>

          <Pressable
            onPress={lireQuestion}
            accessibilityRole="button"
            accessibilityLabel="Écouter la question et les réponses"
            style={({ pressed }) => [
              styles.button,
              styles.secondaryButton,
              pressed && { opacity: 0.6 },
            ]}
          >
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>
              🔊 Écouter la question
            </Text>
          </Pressable>

          {question.options.map((option, i) => {
            const estBonne = i === question.bonne;
            const estChoisie = i === choix;
            const reponduEtBonne = choix !== null && estBonne;
            const reponduEtFausse = choix !== null && estChoisie && !estBonne;
            return (
              <Pressable
                key={i}
                disabled={choix !== null}
                onPress={() => repondre(i)}
                accessibilityRole="button"
                accessibilityLabel={
                  reponduEtBonne ? `${option}, bonne réponse` : reponduEtFausse ? `${option}, mauvaise réponse` : option
                }
                accessibilityState={{ disabled: choix !== null, selected: estChoisie }}
                style={({ pressed }) => [
                  styles.option,
                  reponduEtBonne && { borderColor: couleurs.succes, borderWidth: 3 },
                  reponduEtFausse && { borderColor: couleurs.erreur, borderWidth: 3, borderStyle: "dashed" },
                  pressed && choix === null && { opacity: 0.6 },
                ]}
              >
                {/* Icône en plus de la couleur (WCAG 1.4.1) : ✓ bonne réponse, ✗ mauvais choix */}
                <View style={styles.optionLigne}>
                  <Text style={[styles.optionText, styles.optionTexteFlex]}>{option}</Text>
                  {reponduEtBonne ? (
                    <Text style={[styles.optionIcone, { color: couleurs.succes }]}>✓</Text>
                  ) : reponduEtFausse ? (
                    <Text style={[styles.optionIcone, { color: couleurs.erreur }]}>✗</Text>
                  ) : null}
                </View>
              </Pressable>
            );
          })}

          {choix !== null ? (
            <View accessibilityLiveRegion="polite" style={styles.feedback}>
              <Text
                style={[
                  styles.feedbackTitre,
                  { color: choix === question.bonne ? couleurs.succes : couleurs.erreur },
                ]}
              >
                {choix === question.bonne ? "✓ Bonne réponse !" : "✗ Raté !"}
              </Text>
              <Text style={styles.feedbackTexte}>{question.explication}</Text>

              <Pressable
                onPress={lireExplication}
                accessibilityRole="button"
                accessibilityLabel="Écouter le résultat et l’explication"
                style={({ pressed }) => [
                  styles.button,
                  styles.secondaryButton,
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text style={[styles.buttonText, styles.secondaryButtonText]}>
                  🔊 Écouter l’explication
                </Text>
              </Pressable>

              <Pressable
                onPress={suivant}
            accessibilityRole="button"
                style={({ pressed }) => [styles.button, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.buttonText}>
                  {index + 1 >= questions.length ? "Voir mon score" : "Question suivante"}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    padding: 24,
    paddingTop: 56,
    paddingBottom: 48,
    gap: 16,
  },
  backButton: { alignSelf: "flex-start", paddingVertical: 12 },
  back: { color: colors.accent, fontSize: 16, fontFamily: fonts.semibold },
  title: {
    fontSize: 32,
    fontFamily: fonts.extrabold,
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: colors.textMuted,
    textAlign: "center",
    marginBottom: 8,
  },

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

  progressRow: { flexDirection: "row", justifyContent: "space-between" },
  progressText: { fontSize: 14, fontFamily: fonts.semibold, color: colors.textSoft },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.surfaceActive,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: colors.accent, borderRadius: 5 },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: 20,
    alignItems: "center",
    gap: 8,
  },
  question: {
    fontSize: 20,
    fontFamily: fonts.bold,
    color: colors.text,
    textAlign: "center",
  },

  option: {
    width: "100%",
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  optionText: { fontSize: 16, fontFamily: fonts.semibold, color: colors.text },
  optionLigne: { flexDirection: "row", alignItems: "center", gap: 12 },
  optionTexteFlex: { flex: 1 },
  optionIcone: { fontSize: 22, fontFamily: fonts.extrabold },

  feedback: { gap: 8, marginTop: 4 },
  feedbackTitre: { fontSize: 18, fontFamily: fonts.extrabold, textAlign: "center" },
  feedbackTexte: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: colors.textSoft,
    textAlign: "center",
    marginBottom: 8,
  },

  scoreLabel: { fontSize: 16, fontFamily: fonts.semibold, color: colors.textSoft },
  score: { fontSize: 56, fontFamily: fonts.extrabold, color: colors.accent },
  scoreMessage: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: colors.text,
    textAlign: "center",
  },
});