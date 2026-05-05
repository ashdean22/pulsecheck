import { useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native";
import { supabase } from "../lib/supabase";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signup");

  async function handleAuth() {
    try {
      const result =
        mode === "signup"
          ? await supabase.auth.signUp({ email, password })
          : await supabase.auth.signInWithPassword({ email, password });

      if (result.error) {
        Alert.alert("Error", result.error.message);
      } else {
        console.log("Auth success:", result.data);
      }
    } catch (e: any) {
      Alert.alert("Unexpected error", e.message);
    }
  }

  return (
    <View className="flex-1 bg-white px-6 pt-24">
      <Text className="text-3xl font-bold mb-2">PulseCheck</Text>
      <Text className="text-gray-600 mb-8">
        {mode === "signup" ? "Create an account" : "Sign in"}
      </Text>

      <Text className="text-gray-600 mb-1">Email</Text>
      <TextInput
        className="border border-gray-300 rounded-lg p-3 mb-4"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Text className="text-gray-600 mb-1">Password</Text>
      <TextInput
        className="border border-gray-300 rounded-lg p-3 mb-6"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 6 characters"
        secureTextEntry
      />

      <TouchableOpacity
        className="bg-blue-600 rounded-lg p-4 items-center"
        onPress={handleAuth}
      >
        <Text className="text-white font-bold text-lg">
          {mode === "signup" ? "Create Account" : "Sign In"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="mt-4 items-center"
        onPress={() => setMode(mode === "signup" ? "signin" : "signup")}
      >
        <Text className="text-blue-600">
          {mode === "signup"
            ? "Already have an account? Sign in"
            : "Need an account? Sign up"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
