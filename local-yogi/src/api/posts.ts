import { supabase } from '../lib/supabase';
import type { Post, UUID } from '../types/db';

export async function publicPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('is_public', true)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Post[];
}

export async function communityPosts(communityId: UUID): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('community_id', communityId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Post[];
}

export async function createPost(args: {
  communityId: UUID;
  content?: string;
  imageUrl?: string;
  isPublic?: boolean;
}) {
  const { data: userData } = await supabase.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not authenticated');

  const payload = {
    community_id: args.communityId,
    user_id: uid,
    content: args.content ?? null,
    image_url: args.imageUrl ?? null,
    is_public: !!args.isPublic,
  };

  const { data, error } = await supabase.from('posts').insert(payload).select().single();
  if (error) throw error;
  return data as Post;
}

export async function updatePostPublic(postId: UUID, isPublic: boolean) {
  // Note: Your RLS likely allows only instructor to set is_public=true.
  const { data, error } = await supabase
    .from('posts')
    .update({ is_public: isPublic })
    .eq('id', postId)
    .select()
    .single();

  if (error) throw error;
  return data as Post;
}
