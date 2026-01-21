import { Redirect } from 'expo-router';
import { useAuth } from '../src/providers/AuthProvider';

export default function Index() {
  const { session, role, loading } = useAuth();

  if (loading) return null;

  if (!session) {
    return <Redirect href="/auth" />;
  }

  if (!role) {
    return <Redirect href="/role" />;
  }

  if (role === 'instructor') {
    return <Redirect href="/instructor" />;
  }

  return <Redirect href="/student" />;
}
