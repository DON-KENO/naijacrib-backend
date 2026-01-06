import { View, Text } from "react-native";
import { useEffect, useState } from 'react';
const service = require('../apartmentService');

export default function Profile() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const a = await service.getApartments();
      if (mounted) setCount((a || []).length);
    })();
    return () => { mounted = false };
  }, []);

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold" }}>User Profile</Text>
      <Text>Name: Onyebuchi Kenneth Kencharles</Text>
      <Text>App: NaijaCrib</Text>
      <Text style={{ marginTop: 12 }}>Total listings: {count}</Text>
    </View>
  );
}
