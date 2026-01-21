import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, Alert } from 'react-native';
import { useAuth } from '../../src/providers/AuthProvider';
import { createCommunity, myCommunities } from '../../src/api/community';
import type { Community } from '../../src/types/db';

export default function InstructorHome() {
  const { signOut } = useAuth();
  const [name, setName] = useState('');
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      setCommunities(await myCommunities());
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onCreate = async () => {
    if (!name.trim()) return;

    try {
      setLoading(true);
      await createCommunity(name.trim());
      setName('');
      await load();
    } catch (e: any) {
      Alert.alert('Create failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ padding: 16, gap: 16, marginTop:32 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 22, fontWeight: '600' }}>
          Instructor Dashboard
        </Text>
        <Button title="Sign out" onPress={signOut} />
      </View>

      {/* Create community */}
      <View style={{ gap: 8 }}>
        <Text style={{ fontWeight: '600' }}>Create a Community</Text>
        <TextInput
          placeholder="Community name"
          value={name}
          onChangeText={setName}
          style={{
            borderWidth: 1,
            padding: 10,
            borderRadius: 8,
          }}
        />
        <Button
          title={loading ? 'Creating...' : 'Create'}
          onPress={onCreate}
          disabled={loading}
        />
      </View>

      {/* Communities list */}
      <Text style={{ fontWeight: '600' }}>My Communities</Text>

      <FlatList
        data={communities}
        keyExtractor={(c) => c.id}
        ListEmptyComponent={
          <Text style={{ opacity: 0.6 }}>No communities yet.</Text>
        }
        renderItem={({ item }) => (
          <View
            style={{
              padding: 12,
              borderWidth: 1,
              borderRadius: 8,
              marginBottom: 10,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: '600' }}>
              {item.name}
            </Text>

            <Text style={{ marginTop: 6 }}>
              Invite Code:{' '}
              <Text style={{ fontWeight: '700' }}>
                {item.invite_code}
              </Text>
            </Text>

            <Text style={{ fontSize: 12, opacity: 0.6 }}>
              Share this code with your students
            </Text>
          </View>
        )}
      />

      <Button title="Refresh" onPress={load} />
    </View>
  );
}
