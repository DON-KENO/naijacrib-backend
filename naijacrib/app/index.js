import { View, Text, Button } from "react-native";
import { Link } from "expo-router";

export default function Page() {
  return (
    <View style={{ flex:1, alignItems:"center", justifyContent:"center" }}>
      <Text style={{ fontSize: 30 }}>NaijaCrib</Text>

      <Link href="/search">
        <Button title="Find Hostel / Apartment" />
      </Link>

      <Link href="/profile">
        <Button title="Profile" />
      </Link>
    </View>
  );
}
