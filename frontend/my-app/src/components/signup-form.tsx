import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { Link, router } from "expo-router";
import { authClient } from "@/lib/auth-client";
import { colors, fonts, radius } from "@/constants/theme";

export default function SignupForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async () => {
    setErrorMessage("");

    if (password !== confirm) {
      setErrorMessage("Les mots de passe ne correspondent pas");
      return;
    }

    const { data, error } = await authClient.signUp.email({ name, email, password });

    if (error) {
      setErrorMessage(error.message ?? "Erreur lors de l'inscription");
      return;
    }
    router.replace("/home");
  };

  return (
    <View style={styles.card}>
      <Text style={styles.logo}>Capturama</Text>
      <Text style={styles.title}>Inscription</Text>

      <TextInput
        placeholder="Pseudo"
        placeholderTextColor={colors.textMuted}
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <TextInput
        placeholder="Email"
        placeholderTextColor={colors.textMuted}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        style={styles.input}
      />
      <TextInput
        placeholder="Mot de passe"
        placeholderTextColor={colors.textMuted}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
      />
      <TextInput
        placeholder="Confirmer le mot de passe"
        placeholderTextColor={colors.textMuted}
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        style={styles.input}
      />

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

      <Pressable onPress={handleSubmit} style={styles.button}>
        <Text style={styles.buttonText}>Créer un compte</Text>
      </Pressable>

      <Link href="/" style={styles.link}>Déjà un compte ? Se connecter</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    padding: 24,
    gap: 14,
  },
  logo: {
    fontSize: 18,
    fontFamily: fonts.extrabold,
    color: colors.accent,
    textAlign: "center",
  },
  title: {
    fontSize: 32,
    fontFamily: fonts.extrabold,
    color: colors.text,
    textAlign: "center",
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    color: colors.text,
    fontFamily: fonts.regular,
  },
  error: { color: colors.error, fontFamily: fonts.regular },
  button: {
    backgroundColor: colors.accent,
    padding: 14,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  buttonText: { color: colors.background, fontSize: 16, fontFamily: fonts.bold },
  link: { color: colors.accent, textAlign: "center", fontFamily: fonts.semibold },
});
