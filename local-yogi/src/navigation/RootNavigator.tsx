import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../providers/AuthProvider';

import { AuthScreen } from '../screens/AuthScreen';
import { RoleSelectScreen } from '../screens/RoleSelectScreen';

import { InstructorHome } from '../screens/instructor/InstructorHome';
import { StudentHome } from '../screens/student/StudentHome';

const Stack = createNativeStackNavigator();

export function RootNavigator() {
  const { session, role, loading } = useAuth();

  if (loading) return null;

  // Not logged in
  if (!session) {
    return (
      <Stack.Navigator>
        <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    );
  }

  // Logged in but role not chosen
  if (!role) {
    return (
      <Stack.Navigator>
        <Stack.Screen name="RoleSelect" component={RoleSelectScreen} options={{ title: 'Choose Role' }} />
      </Stack.Navigator>
    );
  }

  // Role-based main
  return (
    <Stack.Navigator>
      {role === 'instructor' ? (
        <Stack.Screen name="InstructorHome" component={InstructorHome} options={{ title: 'Instructor' }} />
      ) : (
        <Stack.Screen name="StudentHome" component={StudentHome} options={{ title: 'Student' }} />
      )}
    </Stack.Navigator>
  );
}
