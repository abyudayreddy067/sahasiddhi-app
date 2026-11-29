import { Profile, Group, TaskCategory } from '@/types/database';

export const FRIEND_NITISH: Profile = {
  id: 'usr_nitish',
  email: 'nitish@sahasiddhi.com',
  full_name: 'Nitish',
  avatar_url: '',
  timezone: 'Asia/Kolkata',
  theme_preference: 'dark',
  accent_color: '#3b82f6', // Clean vibrant Blue
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
};

export const FRIEND_ABYUDAY: Profile = {
  id: 'usr_abyuday',
  email: 'abyuday@sahasiddhi.com',
  full_name: 'Abyuday',
  avatar_url: '',
  timezone: 'Asia/Kolkata',
  theme_preference: 'dark',
  accent_color: '#10b981', // Emerald / Teal
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
};

export const INITIAL_GROUP: Group = {
  id: 'grp_sahasiddhi_core',
  name: 'Nitish & Abyuday Circle',
  invite_code: 'SAHA-NA-2026',
  current_head_id: null, // NO DEFAULT HEAD - Must be mutually selected!
  is_setup_completed: false,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
};

// Essential default category buckets ready for dynamic tasks
export const INITIAL_CATEGORIES: TaskCategory[] = [
  { id: 'cat_health', name: 'Health & Fitness', slug: 'health-fitness', icon: 'HeartPulse', color: '#10b981', is_predefined: true },
  { id: 'cat_digital', name: 'Digital Discipline', slug: 'digital-discipline', icon: 'Smartphone', color: '#f59e0b', is_predefined: true },
  { id: 'cat_career', name: 'Learning & Career', slug: 'learning-career', icon: 'Code2', color: '#3b82f6', is_predefined: true },
  { id: 'cat_dev', name: 'Personal Growth', slug: 'personal-development', icon: 'Compass', color: '#ec4899', is_predefined: true },
  { id: 'cat_resp', name: 'Responsibilities', slug: 'responsibilities', icon: 'CheckSquare', color: '#8b5cf6', is_predefined: true }
];
