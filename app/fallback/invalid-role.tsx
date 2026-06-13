import React from 'react';
import { View, Text } from 'react-native';

export default function InvalidRoleScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'white' }}>
      <Text style={{ color: 'red', fontSize: 20, fontWeight: 'bold' }}>
        Invalid Role Detected
      </Text>
      <Text style={{ marginTop: 10, color: '#333', fontSize: 16 }}>
        Please contact support or try logging in again.
      </Text>
    </View>
  );
}
