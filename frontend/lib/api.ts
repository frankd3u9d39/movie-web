import {
  AuthResponse,
  ApiResponse,
  PaginatedResponse,
  Video,
  Episode,
  Category,
  Watchlist,
  WatchHistory,
  Download,
  StreamingUrl,
  User
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'An error occurred' }));
      throw new Error(error.message || error.error || `HTTP ${response.status}`);
    }
    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    return this.handleResponse<T>(response);
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<T>(response);
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<T>(response);
  }

  async delete<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    return this.handleResponse<T>(response);
  }
}

export const api = new ApiClient(API_BASE_URL);

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }),

  register: (name: string, email: string, password: string, password_confirmation: string) =>
    api.post<AuthResponse>('/auth/register', { name, email, password, password_confirmation }),

  logout: () => api.post<ApiResponse<void>>('/auth/logout'),

  me: () => api.get<ApiResponse<User>>('/auth/me'),
  updateProfile: (data: any) => api.put<ApiResponse<any>>('/auth/profile', data),
};

// Video API
export const videoApi = {
  getFeatured: () => api.get<ApiResponse<Video[]>>('/videos/featured'),
  getTrending: () => api.get<ApiResponse<Video[]>>('/videos/trending'),
  getByCategory: (categorySlug: string, page = 1) =>
    api.get<ApiResponse<Video[]>>(`/videos/category/${categorySlug}?page=${page}`),
  getById: (id: number) => api.get<ApiResponse<Video>>(`/videos/${id}`),
  search: (query: string, filters?: any) =>
    api.get<ApiResponse<Video[]>>(`/videos/search?q=${query}&${new URLSearchParams(filters).toString()}`),
  getStreamingUrl: (videoId: number, quality: string) =>
    api.post<ApiResponse<StreamingUrl>>(`/videos/${videoId}/stream`, { quality }),
};

// Series API
export const seriesApi = {
  getEpisodes: (seriesId: number, season?: number) =>
    api.get<ApiResponse<Episode[]>>(`/series/${seriesId}/episodes${season ? `?season=${season}` : ''}`),
  getEpisodeStreamingUrl: (episodeId: number, quality: string) =>
    api.post<ApiResponse<StreamingUrl>>(`/episodes/${episodeId}/stream`, { quality }),
};

// Category API
export const categoryApi = {
  getAll: () => api.get<ApiResponse<Category[]>>('/categories'),
};

// Watchlist API
export const watchlistApi = {
  getAll: () => api.get<ApiResponse<Watchlist[]>>('/watchlist'),
  add: (videoId: number) => api.post<ApiResponse<Watchlist>>('/watchlist', { video_id: videoId }),
  remove: (videoId: number) => api.delete<ApiResponse<void>>(`/watchlist/${videoId}`),
};

// Watch History API
export const watchHistoryApi = {
  getAll: () => api.get<ApiResponse<WatchHistory[]>>('/watch-history'),
  update: (videoId: number, episodeId: number | null, progress: number, duration: number) =>
    api.post<ApiResponse<WatchHistory>>('/watch-history', { video_id: videoId, episode_id: episodeId, progress, duration }),
};

// Download API
export const downloadApi = {
  getAll: () => api.get<ApiResponse<Download[]>>('/downloads'),
  request: (videoId: number, episodeId: number | null, quality: string) =>
    api.post<ApiResponse<Download>>('/downloads', { video_id: videoId, episode_id: episodeId, quality }),
};

// Admin API
export const adminApi = {
  createVideo: (data: any) => api.post<ApiResponse<{ video_id: number }>>('/admin/videos', data),
  updateVideo: (id: number, data: any) => api.put<ApiResponse<void>>(`/admin/videos/${id}`, data),
  deleteVideo: (id: number) => api.delete<ApiResponse<void>>(`/admin/videos/${id}`),
  getDashboard: () => api.get<ApiResponse<any>>('/admin/dashboard'),
  getUsers: () => api.get<ApiResponse<any>>('/admin/users'),
  getVideos: () => api.get<ApiResponse<any>>('/admin/videos'),
  getDownloads: () => api.get<ApiResponse<any>>('/admin/downloads'),
  getAnalytics: () => api.get<ApiResponse<any>>('/admin/analytics'),
  getCategories: () => api.get<ApiResponse<any>>('/admin/categories'),
  createCategory: (data: any) => api.post<ApiResponse<any>>('/admin/categories', data),
  updateCategory: (id: number, data: any) => api.put<ApiResponse<any>>(`/admin/categories/${id}`, data),
  deleteCategory: (id: number) => api.delete<ApiResponse<any>>(`/admin/categories/${id}`),
  getSettings: () => api.get<ApiResponse<any>>('/admin/settings'),
  updateSettings: (data: any) => api.post<ApiResponse<any>>('/admin/settings', data),
};
