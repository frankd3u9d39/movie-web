'use client';

import { useState, useEffect } from 'react';
import { Video } from '@/types';
import { Save, Loader2 } from 'lucide-react';
import EpisodeManager from './EpisodeManager';

interface VideoFormProps {
  video?: Video | null;
  onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
}

interface Episode {
  id?: number;
  season_number: number;
  episode_number: number;
  title: string;
  description: string;
  duration: number;
  thumbnail_url: string;
  stream_url: string;
  download_url: string;
}

export default function VideoForm({ video, onSubmit, onCancel }: VideoFormProps) {
  const [loading, setLoading] = useState(false);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'movie' as 'movie' | 'series',
    poster_url: '',
    backdrop_url: '',
    trailer_url: '',
    stream_url: '',
    download_url: '',
    duration: 0,
    release_year: new Date().getFullYear(),
    rating: 0,
    imdb_rating: 0,
    age_rating: 'PG-13',
    status: 'draft' as 'draft' | 'published' | 'archived',
  });

  useEffect(() => {
    if (video) {
      setFormData({
        title: video.title || '',
        description: video.description || '',
        type: video.type || 'movie',
        poster_url: video.poster_url || '',
        backdrop_url: video.backdrop_url || '',
        trailer_url: video.trailer_url || '',
        stream_url: video.stream_url || '',
        download_url: video.download_url || '',
        duration: video.duration || 0,
        release_year: video.release_year || new Date().getFullYear(),
        rating: video.rating || 0,
        imdb_rating: video.imdb_rating || 0,
        age_rating: video.age_rating || 'PG-13',
        status: video.status || 'draft',
      });
    }
  }, [video]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const submitData = {
        ...formData,
        ...(formData.type === 'series' && { episodes })
      };
      await onSubmit(submitData);
    } catch (error) {
      console.error('Error submitting form:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value,
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Title *
        </label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
          placeholder="Enter video title"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Description *
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          rows={4}
          className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors resize-none"
          placeholder="Enter video description"
        />
      </div>

      {/* Type and Status */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Type *
          </label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary transition-colors"
          >
            <option value="movie">Movie</option>
            <option value="series">Series</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Status *
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary transition-colors"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* URLs */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Poster URL *
          </label>
          <input
            type="url"
            name="poster_url"
            value={formData.poster_url}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
            placeholder="https://example.com/poster.jpg"
          />
        </div>

        {/* <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Backdrop URL *
          </label>
          <input
            type="url"
            name="backdrop_url"
            value={formData.backdrop_url}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-red-600 transition-colors"
            placeholder="https://example.com/backdrop.jpg"
          />
        </div> */}

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Trailer URL (YouTube)
          </label>
          <input
            type="url"
            name="trailer_url"
            value={formData.trailer_url}
            onChange={handleChange}
            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
            placeholder="https://www.youtube.com/watch?v=VIDEO_ID"
          />
          <p className="mt-1 text-xs text-gray-400">
            Enter a YouTube URL. The trailer will auto-play on the hero banner.
          </p>
        </div>

        {/* Movie-specific URLs */}
        {formData.type === 'movie' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Stream URL (YouTube) *
              </label>
              <input
                type="url"
                name="stream_url"
                value={formData.stream_url}
                onChange={handleChange}
                required={formData.type === 'movie'}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
                placeholder="https://www.youtube.com/watch?v=VIDEO_ID"
              />
              <p className="mt-1 text-xs text-gray-400">
                YouTube URL where users can watch this movie
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Download URL (Google Drive) *
              </label>
              <input
                type="url"
                name="download_url"
                value={formData.download_url}
                onChange={handleChange}
                required={formData.type === 'movie'}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
                placeholder="https://drive.google.com/file/d/..."
              />
              <p className="mt-1 text-xs text-gray-400">
                Google Drive link where users can download this movie
              </p>
            </div>
          </>
        )}
      </div>

      {/* Numbers */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Duration (minutes)
          </label>
          <input
            type="number"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            min="0"
            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
            placeholder="120"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Release Year *
          </label>
          <input
            type="number"
            name="release_year"
            value={formData.release_year}
            onChange={handleChange}
            required
            min="1900"
            max="2100"
            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
            placeholder="2024"
          />
        </div>
      </div>

      {/* Ratings */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Rating (0-10)
          </label>
          <input
            type="number"
            name="rating"
            value={formData.rating}
            onChange={handleChange}
            min="0"
            max="10"
            step="0.1"
            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
            placeholder="8.5"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            IMDB Rating
          </label>
          <input
            type="number"
            name="imdb_rating"
            value={formData.imdb_rating}
            onChange={handleChange}
            min="0"
            max="10"
            step="0.1"
            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
            placeholder="8.5"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Age Rating *
          </label>
          <select
            name="age_rating"
            value={formData.age_rating}
            onChange={handleChange}
            className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary transition-colors"
          >
            <option value="G">G</option>
            <option value="PG">PG</option>
            <option value="PG-13">PG-13</option>
            <option value="R">R</option>
            <option value="NC-17">NC-17</option>
          </select>
        </div>
      </div>

      {/* Episode Manager for Series */}
      {formData.type === 'series' && (
        <div className="pt-6 border-t border-gray-800">
          <EpisodeManager
            seriesId={video?.series?.id}
            initialEpisodes={episodes}
            onEpisodesChange={setEpisodes}
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-800">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-6 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-5 w-5" />
              {video ? 'Update' : 'Create'} Video
            </>
          )}
        </button>
      </div>
    </form>
  );
}
