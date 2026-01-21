import { supabase } from '../lib/supabase';
import type { Community, UUID } from '../types/db';
import { generateInviteCode } from '../lib/inviteCode';

/**
 * Instructor: create a community (with invite code)
 */
export async function createCommunity(name: string): Promise<Community> {

  const { data: userData } = await supabase.auth.getUser();
  console.log('uid:', userData.user?.id);
  
  const inviteCode = generateInviteCode(6);

  const payload = { name, instructor_id: userData.user?.id, invite_code: inviteCode };
  console.log('insert payload:', payload);
  
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not authenticated');

  

  const { error } = await supabase
    .from('communities')
    .insert({
      name,
      instructor_id: uid,
      invite_code: inviteCode,
    });

  if (error) throw error;

  // now fetch normally
  const list = await myCommunities();
  return list[0];

}

/**
 * Instructor: get communities they own
 */
export async function myCommunities(): Promise<Community[]> {
  const { data: userData } = await supabase.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('communities')
    .select('*')
    .eq('instructor_id', uid)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Community[];
}

/**
 * Student: join a community using invite code
 */
export async function joinCommunityByCode(code: string) {
  const { data: userData } = await supabase.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not authenticated');

  // 1️⃣ Look up community by invite code
  const { data: community, error } = await supabase
    .from('communities')
    .select('id')
    .eq('invite_code', code.toUpperCase())
    .single();

  if (error || !community) {
    throw new Error('Invalid invite code');
  }

  // 2️⃣ Join community
  const { error: joinError } = await supabase
    .from('community_members')
    .insert({
      community_id: community.id,
      user_id: uid,
      member_role: 'member',
    });

  if (joinError) {
    // If already joined, Postgres PK will throw error
    if (joinError.code === '23505') {
      throw new Error('You are already a member of this community');
    }
    throw joinError;
  }
}

/**
 * Student: communities the user is a member of
 */
export async function myMemberships(): Promise<Community[]> {
  const { data, error } = await supabase
    .from('community_members')
    .select(`
      community_id,
      communities (*)
    `)
    .order('joined_at', { ascending: false });

  if (error) throw error;

  // Supabase returns nested rows → normalize
  return (data ?? []).map((row: any) => row.communities) as Community[];
}
