// User Types
export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
  subscription_status: 'free' | 'basic' | 'premium';
  subscription_expires_at?: string;
  download_limit: number;
  downloads_used: number;
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    access_token: string;
    token_type: string;
    expires_in: number;
  };
}

// Video Types
export interface Video {
  id: number;
  title: string;
  slug: string;
  description: string;
  type: 'movie' | 'series';
  poster_url: string;
  backdrop_url: string;
  trailer_url?: string;
  stream_url?: string;
  download_url?: string;
  duration?: number;
  release_year: number;
  rating: number;
  imdb_rating?: number;
  age_rating: string;
  is_featured: boolean;
  is_trending: boolean;
  views_count: number;
  downloads_count: number;
  status: 'draft' | 'published' | 'archived';
  published_at?: string;
  categories?: Category[];
  video_files?: VideoFile[];
  series?: Series;
  created_at: string;
  updated_at: string;
}

export interface Series {
  id: number;
  video_id: number;
  total_seasons: number;
  total_episodes: number;
  status: 'ongoing' | 'completed' | 'cancelled';
  episodes?: Episode[];
}

export interface Episode {
  id: number;
  series_id: number;
  season_number: number;
  episode_number: number;
  title: string;
  description: string;
  duration: number;
  thumbnail_url: string;
  stream_url: string;
  download_url: string;
  views_count: number;
  published_at?: string;
  video_files?: VideoFile[];
}

export interface VideoFile {
  id: number;
  video_id?: number;
  episode_id?: number;
  quality: '360p' | '720p' | '1080p' | '4k';
  file_path: string;
  hls_path: string;
  file_size: number;
  bitrate: number;
  codec: string;
  resolution: string;
  is_downloadable: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image?: string;
  is_active: boolean;
}

// Watch History
export interface WatchHistory {
  id: number;
  user_id: number;
  video_id?: number;
  episode_id?: number;
  progress: number;
  duration: number;
  completed: boolean;
  last_watched_at: string;
  video?: Video;
  episode?: Episode;
}

// Watchlist
export interface Watchlist {
  id: number;
  user_id: number;
  video_id: number;
  created_at: string;
  video?: Video;
}

// Download
export interface Download {
  id: number;
  user_id: number;
  video_id?: number;
  episode_id?: number;
  video_file_id: number;
  download_token: string;
  download_url: string;
  expires_at: string;
  downloaded_at?: string;
  status: 'pending' | 'completed' | 'expired' | 'failed';
  created_at: string;
  video?: Video;
  episode?: Episode;
  video_file?: VideoFile;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

// Streaming
export interface StreamingUrl {
  url: string;
  expires_at: string;
  quality: string;
}
