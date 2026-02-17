'use client';

import { useEffect, useState } from 'react';
import { Video } from '@/types';
import { videoApi, adminApi } from '@/lib/api';
import { getImageUrl } from '@/lib/utils';
import { Edit, Trash2, Plus, Eye, Search } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import Modal from '@/components/admin/Modal';
import VideoForm from '@/components/admin/VideoForm';
import Toast from '@/components/admin/Toast';
import Link from 'next/link';

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'movie' | 'series'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const res = await adminApi.getVideos();
      if (res.data && res.data.videos) {
        setVideos(res.data.videos);
      }
    } catch (error) {
      console.error('Error fetching videos:', error);
      showToast('Failed to load videos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    setToast({ message, type });
  };

  const handleAdd = () => {
    setEditingVideo(null);
    setIsModalOpen(true);
  };

  const handleEdit = (video: Video) => {
    setEditingVideo(video);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data: any) => {
    try {
      if (editingVideo) {
        // Update existing video via API
        await adminApi.updateVideo(editingVideo.id, data);
        // Refresh the video list
        await fetchVideos();
        showToast('Video updated successfully!', 'success');
      } else {
        // Create new video via API
        await adminApi.createVideo(data);
        // Refresh the video list
        await fetchVideos();
        showToast('Video created successfully!', 'success');
      }
      setIsModalOpen(false);
      setEditingVideo(null);
    } catch (error: any) {
      console.error('Error saving video:', error);
      showToast(error.message || 'Failed to save video', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this video?')) return;

    try {
      await adminApi.deleteVideo(id);
      await fetchVideos();
      showToast('Video deleted successfully!', 'success');
    } catch (error: any) {
      console.error('Error deleting video:', error);
      showToast(error.message || 'Failed to delete video', 'error');
    }
  };

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || video.type === filterType;
    return matchesSearch && matchesType;
  });

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4"></div>
            <p className="text-white text-xl">Loading videos...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Videos</h1>
          <p className="text-gray-400">{filteredVideos.length} total videos</p>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors font-medium"
        >
          <Plus className="h-5 w-5" />
          Add Video
        </button>
      </div>

      {/* Filters */}
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          {/* Type Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilterType('all')}
              className={`px-4 py-2.5 rounded-lg font-medium transition-colors ${filterType === 'all'
                ? 'bg-primary text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterType('movie')}
              className={`px-4 py-2.5 rounded-lg font-medium transition-colors ${filterType === 'movie'
                ? 'bg-primary text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
            >
              Movies
            </button>
            <button
              onClick={() => setFilterType('series')}
              className={`px-4 py-2.5 rounded-lg font-medium transition-colors ${filterType === 'series'
                ? 'bg-primary text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
            >
              Series
            </button>
          </div>
        </div>
      </div>

      {/* Videos Grid */}
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Video</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Type</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Views</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Rating</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredVideos.map((video) => (
                <tr key={video.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={getImageUrl(video.poster_url)}
                        alt={video.title}
                        className="w-12 h-16 object-cover rounded-lg bg-gray-800"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = '/placeholder.jpg';
                        }}
                      />
                      <div>
                        <p className="text-white font-medium line-clamp-1">{video.title}</p>
                        <p className="text-gray-400 text-sm">{video.release_year}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-gray-700 text-gray-300 text-xs rounded-full font-medium capitalize">
                      {video.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${video.status === 'published' ? 'bg-green-500/20 text-green-500' :
                      video.status === 'draft' ? 'bg-yellow-500/20 text-yellow-500' :
                        'bg-gray-500/20 text-gray-500'
                      }`}>
                      {video.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-gray-300">
                      <Eye className="h-4 w-4" />
                      <span className="text-sm">{video.views_count.toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-yellow-500">
                      <span className="text-sm font-medium">★</span>
                      <span className="text-sm">{video.rating.toFixed(1)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/video/${video.id}`}
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                        title="View"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleEdit(video)}
                        className="p-2 text-blue-400 hover:text-blue-300 hover:bg-gray-700 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(video.id)}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-gray-700 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredVideos.length === 0 && (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-2">No videos found</div>
            <p className="text-gray-500 text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingVideo(null);
        }}
        title={editingVideo ? 'Edit Video' : 'Add New Video'}
        size="lg"
      >
        <VideoForm
          video={editingVideo}
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingVideo(null);
          }}
        />
      </Modal>
    </AdminLayout>
  );
}
