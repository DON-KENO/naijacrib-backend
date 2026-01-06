import { View, Text, TextInput, Button, Alert } from "react-native";
import { useState } from "react";

const BASE_URL = "http://192.168.1.243:3000"; 

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const register = async () => {
    try {
      const res = await fetch(`${BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        Alert.alert("Error", data.error || "Registration failed");
        return;
      }

      Alert.alert("Success", "Account created");
      navigation.navigate("Login");
    } catch {
      Alert.alert("Error", "Network error");
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 20 }}>Register</Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        style={{ borderWidth: 1, marginVertical: 10, padding: 10 }}
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{ borderWidth: 1, marginBottom: 15, padding: 10 }}
      />

      <Button title="Register" onPress={register} />
    </View>
  );
}
