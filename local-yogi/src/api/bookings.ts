import { supabase } from '../lib/supabase';
import type { BookingRequest, UUID } from '../types/db';

export async function createBookingRequest(args: {
  instructorId: UUID;
  message?: string;
}) {
  const { data: userData } = await supabase.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('booking_requests')
    .insert({
      instructor_id: args.instructorId,
      student_id: uid,
      message: args.message ?? null,
      status: 'pending',
    })
    .select()
    .single();

  if (error) throw error;
  return data as BookingRequest;
}

export async function myIncomingBookingRequests(): Promise<BookingRequest[]> {
  const { data: userData } = await supabase.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('booking_requests')
    .select('*')
    .eq('instructor_id', uid)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as BookingRequest[];
}

export async function updateBookingStatus(id: UUID, status: BookingRequest['status']) {
  const { data, error } = await supabase
    .from('booking_requests')
    .update({ status })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as BookingRequest;
}
