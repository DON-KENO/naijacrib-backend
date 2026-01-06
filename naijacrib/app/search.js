import { View, Text, Button, FlatList, TextInput } from "react-native";
import { useState } from "react";
import { searchApartments } from "../services/apartmentService";

export default function SearchScreen({ navigation }) {
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [data, setData] = useState([]);

  const handleSearch = async () => {
    const results = await searchApartments({
      location,
      maxPrice: price
    });
    setData(results);
  };

  return (
    <View style={{ padding: 15 }}>
      <TextInput
        placeholder="Location"
        value={location}
        onChangeText={setLocation}
        style={{ borderWidth: 1, marginBottom: 10, padding: 8 }}
      />

      <TextInput
        placeholder="Max Price"
        keyboardType="numeric"
        value={price}
        onChangeText={setPrice}
        style={{ borderWidth: 1, marginBottom: 10, padding: 8 }}
      />

      <Button title="Search" onPress={handleSearch} />

<FlatList
  data={data}
  keyExtractor={item => item.id.toString()}
  renderItem={({ item }) => (
    <View style={{ marginBottom: 20 }}>
      <Image
        source={{ uri: item.image }}
        style={{
          width: "100%",
          height: 160,
          borderRadius: 10
        }}
      />
      <Text>{item.title}</Text>
      <Text>₦{item.price}</Text>
    </View>
  )}
/>
    </View>
  );
}
