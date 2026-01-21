import { supabase } from '../lib/supabase';
import type { Comment, UUID } from '../types/db';

export async function postComments(postId: UUID): Promise<Comment[]> {
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('post_id', postId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data ?? []) as Comment[];
}

export async function addComment(postId: UUID, content: string) {
  const { data: userData } = await supabase.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('comments')
    .insert({ post_id: postId, user_id: uid, content })
    .select()
    .single();

  if (error) throw error;
  return data as Comment;
}
