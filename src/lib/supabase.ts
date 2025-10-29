import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  facility: string;
  state: string;
  source: 'Assessment' | 'Consultancy' | 'LinkedIn' | 'WhatsApp' | 'Call' | 'Email' | 'Referral';
  score?: number;
  efficiency_level?: string;
  product_service: string;
  selected_services?: string[];
  status: string;
  closed_reason?: string;
  comments?: string;
  value_per_annum?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
};

export type ConsultancyBooking = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  country: string;
  state: string;
  city: string;
  facility: string;
  website: string | null;
  product_service: string;
  reason: string;
  preferred_date: string;
  preferred_time: string;
  timezone: string;
  timezone_value: string;
  ist_time: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Assessment = {
  id: string;
  name: string;
  email: string;
  phone: string;
  facility: string;
  country?: string;
  state: string;
  specialties?: string[];
  score: number;
  time_taken: number;
  efficiency_level: string;
  comments?: string;
  product_service: string;
  selected_challenges?: string[];
  recommended_services?: string[];
  created_at: string;
};

export type Campaign = {
  id: string;
  name: string;
  description?: string;
  target_audience?: string;
  start_date?: string;
  end_date?: string;
  budget?: number;
  status: string;
  created_at: string;
  updated_at: string;
};
