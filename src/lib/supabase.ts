import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Property {
  id: string;
  title: string;
  location: string;
  description: string;
  price: string;
  type: string;
  status: string;
  area: string;
  bedrooms: number | null;
  bathrooms: number | null;
  image_url: string;
  gallery: string[] | null;
  features: string[] | null;
  created_at: string;
  price_value: number | null;
  area_value: number | null;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  rera_number: string | null;
  builder: string | null;
  possession_date: string | null;
  is_verified: boolean;
  price_per_sqft: number | null;
  video_url: string | null;
  virtual_tour_url: string | null;
  floor_plan_url: string | null;
  nearby_amenities: Record<string, any> | null;
  vastu_compliant: boolean;
  facing: string | null;
  age: string | null;
  furnishing: string | null;
  views_count: number;
}

export interface Lead {
  id: string;
  property_id: string | null;
  name: string;
  email: string | null;
  phone: string;
  lead_type: string;
  message: string | null;
  preferred_date: string | null;
  preferred_time: string | null;
  status: string;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  property_id: string;
  created_at: string;
}

export interface Review {
  id: string;
  user_id: string;
  property_id: string | null;
  reviewer_name: string;
  rating: number;
  title: string | null;
  body: string | null;
  is_verified_buyer: boolean;
  created_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  category: string;
  image_url: string | null;
  author: string;
  published: boolean;
  published_at: string;
  created_at: string;
}

export interface Locality {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  walkability_score: number;
  safety_score: number;
  school_rating: number;
  avg_price_per_sqft: number | null;
  price_trend: Record<string, number> | null;
  future_projects: any[] | null;
  amenities: Record<string, any> | null;
  created_at: string;
}
