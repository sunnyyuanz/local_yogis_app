import React from 'react';
import { View, Button, Text } from 'react-native';
import { useAuth } from '../providers/AuthProvider';

export function RoleSelectScreen() {
  const { setRole } = useAuth();

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 18 }}>How will you use this app?</Text>
      <Button title="I'm a Yoga Instructor" onPress={() => setRole('instructor')} />
      <Button title="I'm a Student" onPress={() => setRole('student')} />
    </View>
  );
}
