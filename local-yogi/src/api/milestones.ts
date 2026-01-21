import { supabase } from '../lib/supabase';
import type { Milestone, MilestoneEntry, UUID } from '../types/db';

export async function myMilestones(): Promise<Milestone[]> {
  const { data, error } = await supabase
    .from('milestones')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Milestone[];
}

export async function createMilestone(title: string, type = 'custom') {
  const { data: userData } = await supabase.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('milestones')
    .insert({ user_id: uid, title, type, is_private: true })
    .select()
    .single();
  if (error) throw error;
  return data as Milestone;
}

export async function milestoneEntries(milestoneId: UUID): Promise<MilestoneEntry[]> {
  const { data, error } = await supabase
    .from('milestone_entries')
    .select('*')
    .eq('milestone_id', milestoneId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as MilestoneEntry[];
}

export async function addMilestoneEntry(milestoneId: UUID, notes: string) {
  const { data, error } = await supabase
    .from('milestone_entries')
    .insert({ milestone_id: milestoneId, notes })
    .select()
    .single();
  if (error) throw error;
  return data as MilestoneEntry;
}
