import { View, Text,Image } from "react-native";
import { useEffect, useState } from "react";
import { getApartmentById } from "../services/apartmentService";

export default function DetailsScreen({ route }) {
  const { id } = route.params;
  const [apt, setApt] = useState(null);

  useEffect(() => {
    getApartmentById(id).then(setApt);
  }, [id]);

  if (!apt) return <Text>Loading...</Text>;

   return (
  <View style={{ padding: 20 }}>
    <Image
      source={{ uri: apt.image }}
      style={{
        width: "100%",
        height: 200,
        borderRadius: 12,
        marginBottom: 15
      }}
    />

    <Text style={{ fontSize: 18, fontWeight: "bold" }}>
      {apt.title}
    </Text>
    <Text>Location: {apt.location}</Text>
    <Text>Price: ₦{apt.price}</Text>
    <Text>Bedrooms: {apt.bedrooms}</Text>
  </View>
  );
}