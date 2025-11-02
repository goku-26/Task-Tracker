import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Button, Alert, ActivityIndicator } from "react-native";
import { createUserWithEmailAndPassword, onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { useRouter, Link } from "expo-router";

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u) router.replace("/");
    });
    return unsub;
  }, []);

  const handleRegister = async () => {
    if (!email.trim() || !password.trim()) {
      return Alert.alert("Missing fields", "Email and password are required.");
    }

    if (password.length < 6) {
      return Alert.alert("Weak password", "Password must be at least 6 characters.");
    }

    try {
      setLoading(true);
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      router.replace("/");
    } catch (err: any) {
      let message = "Registration failed. Please try again.";

      switch (err.code) {
        case "auth/email-already-in-use":
          message = "Email already registered.";
          break;
        case "auth/invalid-email":
          message = "Invalid email format.";
          break;
        case "auth/weak-password":
          message = "Password is too weak (min 6 characters).";
          break;
      }

      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ padding: 20, marginTop: 60 }}>
      <Text style={{ fontSize: 28, fontWeight: "700", marginBottom: 20 }}>Create account</Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        style={{ borderWidth: 1, padding: 12, borderRadius: 8, marginBottom: 12 }}
      />

      <TextInput
        placeholder="Password (min 6 characters)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{ borderWidth: 1, padding: 12, borderRadius: 8, marginBottom: 16 }}
      />

      {loading ? (
        <ActivityIndicator size="small" />
      ) : (
        <Button title="Register" onPress={handleRegister} />
      )}

      <View style={{ marginTop: 16 }}>
        <Link href="/login" style={{ color: "#2f80ed" }}>
          Already have an account? Login
        </Link>
      </View>
    </View>
  );
}
