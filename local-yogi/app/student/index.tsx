import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, Alert } from 'react-native';
import { useAuth } from '../../src/providers/AuthProvider';
import {
  joinCommunityByCode,
  myMemberships,
} from '../../src/api/community';
import { publicPosts } from '../../src/api/posts';
import {
  createMilestone,
  myMilestones,
} from '../../src/api/milestones';
import type { Community, Milestone, Post } from '../../src/types/db';

export default function StudentHome() {
  const { signOut } = useAuth();

  const [inviteCode, setInviteCode] = useState('');
  const [communities, setCommunities] = useState<Community[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [newMilestone, setNewMilestone] = useState('');

  const load = async () => {
    try {
      setCommunities(await myMemberships());
      setPosts(await publicPosts());
      setMilestones(await myMilestones());
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onJoin = async () => {
    if (!inviteCode.trim()) return;

    try {
      await joinCommunityByCode(inviteCode.trim());
      setInviteCode('');
      await load();
    } catch (e: any) {
      Alert.alert('Join failed', e.message);
    }
  };

  const onCreateMilestone = async () => {
    if (!newMilestone.trim()) return;

    try {
      await createMilestone(newMilestone.trim(), 'custom');
      setNewMilestone('');
      await load();
    } catch (e: any) {
      Alert.alert('Milestone error', e.message);
    }
  };

  return (
    <View style={{ padding: 16, gap: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 22, fontWeight: '600' }}>
          Student Home
        </Text>
        <Button title="Sign out" onPress={signOut} />
      </View>

      {/* Join community */}
      <View style={{ gap: 8 }}>
        <Text style={{ fontWeight: '600' }}>Join a Community</Text>
        <TextInput
          placeholder="Enter invite code"
          autoCapitalize="characters"
          value={inviteCode}
          onChangeText={setInviteCode}
          style={{
            borderWidth: 1,
            padding: 10,
            borderRadius: 8,
          }}
        />
        <Button title="Join" onPress={onJoin} />
      </View>

      {/* My communities */}
      <Text style={{ fontWeight: '600' }}>My Communities</Text>
      <FlatList
        data={communities}
        keyExtractor={(c) => c.id}
        ListEmptyComponent={
          <Text style={{ opacity: 0.6 }}>
            You haven’t joined any communities yet.
          </Text>
        }
        renderItem={({ item }) => (
          <Text style={{ paddingVertical: 4 }}>• {item.name}</Text>
        )}
      />

      {/* Public posts */}
      <Text style={{ fontWeight: '600' }}>Public Posts</Text>
      <FlatList
        data={posts}
        keyExtractor={(p) => p.id}
        ListEmptyComponent={
          <Text style={{ opacity: 0.6 }}>No public posts yet.</Text>
        }
        renderItem={({ item }) => (
          <View
            style={{
              paddingVertical: 8,
              borderBottomWidth: 1,
              opacity: 0.9,
            }}
          >
            <Text>{item.content ?? '(no text)'}</Text>
            <Text style={{ fontSize: 12, opacity: 0.6 }}>
              {new Date(item.created_at).toLocaleString()}
            </Text>
          </View>
        )}
      />

      {/* Milestones */}
      <View style={{ gap: 8 }}>
        <Text style={{ fontWeight: '600' }}>My Milestones</Text>
        <TextInput
          placeholder="New milestone title"
          value={newMilestone}
          onChangeText={setNewMilestone}
          style={{
            borderWidth: 1,
            padding: 10,
            borderRadius: 8,
          }}
        />
        <Button title="Create Milestone" onPress={onCreateMilestone} />
        <FlatList
          data={milestones}
          keyExtractor={(m) => m.id}
          ListEmptyComponent={
            <Text style={{ opacity: 0.6 }}>
              No milestones yet.
            </Text>
          }
          renderItem={({ item }) => (
            <Text style={{ paddingVertical: 4 }}>• {item.title}</Text>
          )}
        />
      </View>

      <Button title="Refresh" onPress={load} />
    </View>
  );
}
