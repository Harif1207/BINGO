import { Stack } from 'expo-router';

export default function FallbackLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="invalid-role" />
    </Stack>
  );
}
