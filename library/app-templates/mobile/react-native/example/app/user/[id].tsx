// Expo Router screen at /user/[id]. Reads the dynamic route param, drives server
// state through the useUser hook, and handles every state explicitly:
// loading → error → empty → success. This is the pattern AGENTS.md asks for.
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useUser } from '../../hooks/useUser';

export default function UserScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const userId = Number(id);
  const { user, isLoading, error } = useUser(userId);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text accessibilityRole="text" testID="loading">
          Loading…
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text accessibilityRole="alert" testID="error">
          Could not load user: {error.message}
        </Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text testID="empty">No user found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container} accessibilityLabel="User profile">
      <Text style={styles.name}>{user.name}</Text>
      <Text style={styles.email}>{user.email}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  name: { fontSize: 20, fontWeight: '600' },
  email: { fontSize: 16, color: '#555' },
});
