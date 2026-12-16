export interface User {
  id: number;
  full_name: string;
  email: string;
  role: 'admin' | 'contributor' | 'user';
  is_active: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export type CategoryType = 'heritage' | 'event' | 'archive' | 'knowledge';

export interface CulturalCategory {
  id: number;
  name: string;
  slug: string;
  category_type: CategoryType;
  description: string;
  cultural_significance?: string | null;
  region_focus?: string | null;
  key_examples?: string[] | null;
  image_url?: string | null;
  icon_name?: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface HeritageSite {
  id: number;
  name: string;
  slug: string;
  short_summary: string;
  historical_description: string;
  location: string;
  district: string;
  state: string;
  historical_period: string;
  architectural_significance: string;
  cultural_importance: string;
  opening_hours?: string | null;
  latitude: number;
  longitude: number;
  references_sources: string;
  image_url: string;
  gallery_images?: string[] | null;
  is_featured: boolean;
  is_demo_data: boolean;
  category_id: number;
  category?: CulturalCategory | null;
  created_at: string;
  updated_at: string;
}

export interface HeritageSiteDetail extends HeritageSite {
  related_sites: HeritageSite[];
}

export interface HeritageFilters {
  districts: string[];
  periods: string[];
  categories: { id: number; name: string; slug: string }[];
}

export interface CulturalEvent {
  id: number;
  name: string;
  slug: string;
  description: string;
  event_date: string;
  end_date?: string | null;
  location: string;
  district: string;
  cultural_significance: string;
  organizer_info?: string | null;
  image_url: string;
  is_featured: boolean;
  is_demo_data: boolean;
  category_id: number;
  category?: CulturalCategory | null;
  created_at: string;
  updated_at: string;
}

export type MediaType = 'image' | 'document' | 'audio' | 'artwork';

export interface DigitalArchive {
  id: number;
  title: string;
  description: string;
  approximate_period?: string | null;
  contributor_name: string;
  attribution_copyright: string;
  location: string;
  source_reference: string;
  media_url: string;
  media_type: MediaType;
  file_size_bytes?: number | null;
  is_demo_data: boolean;
  category_id: number;
  heritage_site_id?: number | null;
  category?: CulturalCategory | null;
  created_at: string;
  updated_at: string;
}

export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface CommunitySubmission {
  id: number;
  contributor_name: string;
  email: string;
  submission_category: string;
  title: string;
  description: string;
  location: string;
  attachment_url?: string | null;
  attachment_name?: string | null;
  status: SubmissionStatus;
  admin_notes?: string | null;
  reviewed_by?: number | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CommunitySubmissionReceipt {
  id: number;
  title: string;
  submission_category: string;
  status: SubmissionStatus;
  created_at: string;
  message: string;
}

export interface PublicStats {
  total_heritage_sites: number;
  total_cultural_events: number;
  total_digital_archives: number;
  total_community_contributions: number;
  total_categories: number;
}

export interface HomeBundle {
  stats: PublicStats;
  featured_sites: HeritageSite[];
  upcoming_events: CulturalEvent[];
  knowledge_categories: CulturalCategory[];
}

export interface ChartPoint {
  label: string;
  count: number;
}

export interface AdminDashboardStats {
  total_heritage_sites: number;
  total_cultural_events: number;
  total_digital_archives: number;
  pending_community_submissions: number;
  approved_community_submissions: number;
  rejected_community_submissions: number;
  total_categories: number;
  sites_by_category: ChartPoint[];
  events_by_month: ChartPoint[];
  submissions_by_status: ChartPoint[];
  submissions_by_category: ChartPoint[];
  archives_by_category: ChartPoint[];
}
