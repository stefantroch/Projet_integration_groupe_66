import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { authClient } from "@/lib/auth-client";
import { colors, fonts, radius } from "@/constants/theme";
import { Link, router } from "expo-router";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async () => {
    setErrorMessage("");
    const { data, error } = await authClient.signIn.email({ email, password });

    if (error) {
      setErrorMessage(error.message ?? "Erreur de connexion");
      return;
    }
    router.replace("/home");
  };

  return (
    <View style={styles.card}>
      <Text style={styles.logo}>Capturama</Text>
      <Text style={styles.title}>Connexion</Text>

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

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

      <Pressable onPress={handleSubmit} style={styles.button}>
        <Text style={styles.buttonText}>Se connecter</Text>
      </Pressable>

      <Link href="/signup" style={styles.link}>Pas de compte ? S’inscrire</Link>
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
  error: {
    color: colors.error,
    fontFamily: fonts.regular,
  },
  button: {
    backgroundColor: colors.accent,
    padding: 14,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  buttonText: {
    color: colors.background,
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  link: {
    color: colors.accent,
    textAlign: "center",
    fontFamily: fonts.semibold,
  },
});
