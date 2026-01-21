export type UUID = string;

export type Community = {
  id: UUID;
  instructor_id: UUID;
  name: string;
  invite_code: string;
  created_at: string;
};


export type CommunityMember = {
  community_id: UUID;
  user_id: UUID;
  member_role: 'member' | 'instructor';
  joined_at: string;
};

export type Post = {
  id: UUID;
  community_id: UUID;
  user_id: UUID;
  content: string | null;
  image_url: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
};

export type Comment = {
  id: UUID;
  post_id: UUID;
  user_id: UUID;
  content: string;
  created_at: string;
};

export type Milestone = {
  id: UUID;
  user_id: UUID;
  title: string;
  type: string;
  is_private: boolean;
  created_at: string;
};

export type MilestoneEntry = {
  id: UUID;
  milestone_id: UUID;
  notes: string | null;
  image_url: string | null;
  created_at: string;
};

export type BookingRequest = {
  id: UUID;
  instructor_id: UUID;
  student_id: UUID;
  requested_start: string | null;
  requested_end: string | null;
  location_note: string | null;
  message: string | null;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  created_at: string;
  updated_at: string;
};

export type Role = 'instructor' | 'student';
