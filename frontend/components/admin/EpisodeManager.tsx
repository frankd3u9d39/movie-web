'use client';

import { useState } from 'react';
import { Plus, Edit, Trash2, Save, X } from 'lucide-react';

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

interface EpisodeManagerProps {
  seriesId?: number;
  initialEpisodes?: Episode[];
  onEpisodesChange?: (episodes: Episode[]) => void;
}

export default function EpisodeManager({ seriesId, initialEpisodes = [], onEpisodesChange }: EpisodeManagerProps) {
  const [episodes, setEpisodes] = useState<Episode[]>(initialEpisodes);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [formData, setFormData] = useState<Episode>({
    season_number: 1,
    episode_number: 1,
    title: '',
    description: '',
    duration: 0,
    thumbnail_url: '',
    stream_url: '',
    download_url: '',
  });

  const handleAdd = () => {
    setEditingIndex(-1);
    setFormData({
      season_number: 1,
      episode_number: episodes.length + 1,
      title: '',
      description: '',
      duration: 0,
      thumbnail_url: '',
      stream_url: '',
      download_url: '',
    });
  };

  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setFormData({ ...episodes[index] });
  };

  const handleSave = () => {
    let updatedEpisodes;
    if (editingIndex === -1) {
      // Add new episode
      updatedEpisodes = [...episodes, formData];
    } else if (editingIndex !== null) {
      // Update existing episode
      updatedEpisodes = episodes.map((ep, idx) =>
        idx === editingIndex ? formData : ep
      );
    } else {
      return;
    }

    setEpisodes(updatedEpisodes);
    onEpisodesChange?.(updatedEpisodes);
    setEditingIndex(null);
    setFormData({
      season_number: 1,
      episode_number: 1,
      title: '',
      description: '',
      duration: 0,
      thumbnail_url: '',
      stream_url: '',
      download_url: '',
    });
  };

  const handleDelete = (index: number) => {
    if (!confirm('Are you sure you want to delete this episode?')) return;
    const updatedEpisodes = episodes.filter((_, idx) => idx !== index);
    setEpisodes(updatedEpisodes);
    onEpisodesChange?.(updatedEpisodes);
  };

  const handleCancel = () => {
    setEditingIndex(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value,
    }));
  };

  // Group episodes by season
  const episodesBySeason = episodes.reduce((acc, ep) => {
    if (!acc[ep.season_number]) {
      acc[ep.season_number] = [];
    }
    acc[ep.season_number].push(ep);
    return acc;
  }, {} as Record<number, Episode[]>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Episodes</h3>
        <button
          type="button"
          onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
        >
          <Plus className="h-4 w-4" />
          Add Episode
        </button>
      </div>

      {/* Episode Form */}
      {editingIndex !== null && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 space-y-4">
          <h4 className="text-white font-medium">
            {editingIndex === -1 ? 'Add New Episode' : 'Edit Episode'}
          </h4>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Season Number *
              </label>
              <input
                type="number"
                name="season_number"
                value={formData.season_number}
                onChange={handleChange}
                min="1"
                required
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Episode Number *
              </label>
              <input
                type="number"
                name="episode_number"
                value={formData.episode_number}
                onChange={handleChange}
                min="1"
                required
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>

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
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white focus:outline-none focus:border-primary"
              placeholder="Episode title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white focus:outline-none focus:border-primary resize-none"
              placeholder="Episode description"
            />
          </div>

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
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white focus:outline-none focus:border-primary"
                placeholder="45"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Thumbnail URL
              </label>
              <input
                type="url"
                name="thumbnail_url"
                value={formData.thumbnail_url}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white focus:outline-none focus:border-primary"
                placeholder="https://..."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Stream URL (YouTube) *
            </label>
            <input
              type="url"
              name="stream_url"
              value={formData.stream_url}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white focus:outline-none focus:border-primary"
              placeholder="https://www.youtube.com/watch?v=..."
            />
            <p className="mt-1 text-xs text-gray-400">
              YouTube URL for streaming this episode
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
              required
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white focus:outline-none focus:border-primary"
              placeholder="https://drive.google.com/..."
            />
            <p className="mt-1 text-xs text-gray-400">
              Google Drive link for downloading this episode
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Save className="h-4 w-4" />
              Save Episode
            </button>
          </div>
        </div>
      )}

      {/* Episodes List */}
      {Object.keys(episodesBySeason).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(episodesBySeason)
            .sort(([a], [b]) => parseInt(a) - parseInt(b))
            .map(([season, seasonEpisodes]) => (
              <div key={season} className="space-y-3">
                <h4 className="text-white font-medium">Season {season}</h4>
                <div className="space-y-2">
                  {seasonEpisodes
                    .sort((a, b) => a.episode_number - b.episode_number)
                    .map((episode, idx) => {
                      const globalIndex = episodes.indexOf(episode);
                      return (
                        <div
                          key={globalIndex}
                          className="flex items-center justify-between bg-gray-800 border border-gray-700 rounded-lg p-3"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-3">
                              <span className="text-gray-400 text-sm font-medium">
                                E{episode.episode_number}
                              </span>
                              <span className="text-white font-medium">{episode.title}</span>
                            </div>
                            {episode.description && (
                              <p className="text-gray-400 text-sm mt-1 line-clamp-1">
                                {episode.description}
                              </p>
                            )}
                            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                              {episode.duration > 0 && <span>{episode.duration} min</span>}
                              {episode.stream_url && <span>✓ Stream</span>}
                              {episode.download_url && <span>✓ Download</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(globalIndex)}
                              className="p-2 text-blue-400 hover:text-blue-300 hover:bg-gray-700 rounded transition-colors"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(globalIndex)}
                              className="p-2 text-red-400 hover:text-red-300 hover:bg-gray-700 rounded transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="text-center py-8 bg-gray-800 border border-gray-700 rounded-lg">
          <p className="text-gray-400">No episodes added yet</p>
          <p className="text-gray-500 text-sm mt-1">Click "Add Episode" to get started</p>
        </div>
      )}
    </div>
  );
}
