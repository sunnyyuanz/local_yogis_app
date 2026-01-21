import { View, Text, Button } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/providers/AuthProvider';

export default function Role() {
  const router = useRouter();
  const { setRole } = useAuth();

  const choose = async (role: 'instructor' | 'student') => {
    try {
      await setRole(role);     // saves to Supabase user metadata + local cache
      router.replace('/');     // triggers app/index.tsx redirect logic
    } catch (e: any) {
      // optional: show alert if you want
      console.warn('Set role failed:', e?.message ?? e);
    }
  };

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 18 }}>How will you use the app?</Text>
      <Button title="I'm a Yoga Instructor" onPress={() => choose('instructor')} />
      <Button title="I'm a Student" onPress={() => choose('student')} />
    </View>
  );
}
