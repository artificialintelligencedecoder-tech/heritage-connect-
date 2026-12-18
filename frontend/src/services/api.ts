import type {
  AdminDashboardStats,
  CategoryType,
  CommunitySubmission,
  CommunitySubmissionReceipt,
  CulturalCategory,
  CulturalEvent,
  DigitalArchive,
  HeritageFilters,
  HeritageSite,
  HeritageSiteDetail,
  HomeBundle,
  PublicStats,
  SubmissionStatus,
  TokenResponse,
  User,
} from '../types';

const TOKEN_STORAGE_KEY = 'hc_access_token';
const USER_STORAGE_KEY = 'hc_user_profile';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredSession(token: string, user: User): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function clearStoredSession(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  const token = getStoredToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json') || contentType.includes('+json');
  const data = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const detail =
      typeof data === 'object' && data !== null && 'detail' in data
        ? String((data as { detail: unknown }).detail)
        : `Request failed with status ${res.status}`;
    throw new Error(detail);
  }

  if (!isJson) {
    throw new Error('The API returned an unexpected response. Check the backend configuration.');
  }

  return data as T;
}

function buildQuery(params: Record<string, string | number | boolean | undefined | null>): string {
  const qs = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== null && val !== '') {
      qs.set(key, String(val));
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<TokenResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (full_name: string, email: string, password: string) =>
    request<TokenResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ full_name, email, password }),
    }),
  me: () => request<User>('/api/auth/me'),

  // Dashboard stats
  getPublicStats: () => request<PublicStats>('/api/dashboard/public-stats'),
  getHomeBundle: () => request<HomeBundle>('/api/dashboard/home-bundle'),
  getAdminStats: () => request<AdminDashboardStats>('/api/dashboard/admin-stats'),

  // Categories & Knowledge Hub
  getCategories: (categoryType?: CategoryType) =>
    request<CulturalCategory[]>(`/api/categories${buildQuery({ category_type: categoryType })}`),
  getCategory: (slugOrId: string) => request<CulturalCategory>(`/api/categories/${slugOrId}`),
  createCategory: (payload: Partial<CulturalCategory>) =>
    request<CulturalCategory>('/api/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id: number, payload: Partial<CulturalCategory>) =>
    request<CulturalCategory>(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCategory: (id: number) =>
    request<void>(`/api/categories/${id}`, { method: 'DELETE' }),

  // Heritage Sites
  getHeritageFilters: () => request<HeritageFilters>('/api/heritage/filters'),
  getHeritageSites: (params?: {
    search?: string;
    district?: string;
    category_id?: number;
    period?: string;
    featured?: boolean;
    sort_by?: string;
  }) => request<HeritageSite[]>(`/api/heritage${buildQuery(params || {})}`),
  getHeritageSite: (slugOrId: string) => request<HeritageSiteDetail>(`/api/heritage/${slugOrId}`),
  createHeritageSite: (payload: Partial<HeritageSite>) =>
    request<HeritageSite>('/api/heritage', { method: 'POST', body: JSON.stringify(payload) }),
  updateHeritageSite: (id: number, payload: Partial<HeritageSite>) =>
    request<HeritageSite>(`/api/heritage/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteHeritageSite: (id: number) =>
    request<void>(`/api/heritage/${id}`, { method: 'DELETE' }),

  // Cultural Events
  getEvents: (params?: {
    search?: string;
    category_id?: number;
    district?: string;
    timeline?: 'all' | 'upcoming' | 'past';
    featured?: boolean;
  }) => request<CulturalEvent[]>(`/api/events${buildQuery(params || {})}`),
  getEvent: (slugOrId: string) => request<CulturalEvent>(`/api/events/${slugOrId}`),
  createEvent: (payload: Partial<CulturalEvent>) =>
    request<CulturalEvent>('/api/events', { method: 'POST', body: JSON.stringify(payload) }),
  updateEvent: (id: number, payload: Partial<CulturalEvent>) =>
    request<CulturalEvent>(`/api/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteEvent: (id: number) =>
    request<void>(`/api/events/${id}`, { method: 'DELETE' }),

  // Digital Archives
  getArchives: (params?: {
    search?: string;
    category_id?: number;
    media_type?: string;
    heritage_site_id?: number;
  }) => request<DigitalArchive[]>(`/api/archives${buildQuery(params || {})}`),
  uploadArchive: (formData: FormData) =>
    request<DigitalArchive>('/api/archives/upload', { method: 'POST', body: formData }),
  updateArchive: (id: number, payload: Partial<DigitalArchive>) =>
    request<DigitalArchive>(`/api/archives/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteArchive: (id: number) =>
    request<void>(`/api/archives/${id}`, { method: 'DELETE' }),

  // Community Contributions
  getSubmissionCategories: () => request<string[]>('/api/contributions/categories'),
  submitContribution: (formData: FormData) =>
    request<CommunitySubmissionReceipt>('/api/contributions', { method: 'POST', body: formData }),
  getSubmissions: (status?: SubmissionStatus) =>
    request<CommunitySubmission[]>(`/api/contributions${buildQuery({ status })}`),
  reviewSubmission: (id: number, status: SubmissionStatus, admin_notes?: string) =>
    request<CommunitySubmission>(`/api/contributions/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ status, admin_notes }),
    }),
  deleteSubmission: (id: number) =>
    request<void>(`/api/contributions/${id}`, { method: 'DELETE' }),

  // Admin Image Upload
  uploadAdminImage: (subfolder: 'heritage' | 'events' | 'archives' | 'categories', file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ url: string; original_name: string }>(`/api/uploads/image?subfolder=${subfolder}`, {
      method: 'POST',
      body: fd,
    });
  },
};
