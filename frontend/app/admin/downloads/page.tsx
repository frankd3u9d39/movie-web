'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { Download, Search, Filter, CheckCircle, Clock, XCircle, Eye } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';

interface DownloadRequest {
  id: number;
  user: string;
  email: string;
  video: string;
  quality: string;
  status: 'pending' | 'completed' | 'expired' | 'failed';
  requestedAt: string;
  expiresAt?: string;
}

export default function AdminDownloadsPage() {
  const [downloads, setDownloads] = useState<DownloadRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed' | 'expired' | 'failed'>('all');

  useEffect(() => {
    fetchDownloads();
  }, []);

  const fetchDownloads = async () => {
    try {
      const res = await adminApi.getDownloads();
      if (res.data && res.data.downloads) {
        setDownloads(res.data.downloads.map((d: any) => ({
          id: d.id,
          user: d.user_name,
          email: d.user_email,
          video: d.episode_title ? `${d.video_title} - ${d.episode_title}` : d.video_title,
          quality: 'HD', // Backend doesn't store quality string in downloads table easily accessible without join on video_files, assume HD or fetch join
          status: d.status,
          requestedAt: d.created_at,
          expiresAt: d.expires_at
        })));
      }
    } catch (error) {
      console.error('Error fetching downloads:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDownloads = downloads.filter(download => {
    const matchesSearch =
      download.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      download.video.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || download.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'expired': return <XCircle className="h-4 w-4" />;
      case 'failed': return <XCircle className="h-4 w-4" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500/20 text-green-500';
      case 'pending': return 'bg-yellow-500/20 text-yellow-500';
      case 'expired': return 'bg-gray-500/20 text-gray-500';
      case 'failed': return 'bg-red-500/20 text-red-500';
      default: return 'bg-gray-500/20 text-gray-500';
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4"></div>
            <p className="text-white text-xl">Loading downloads...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Downloads</h1>
          <p className="text-gray-400">{filteredDownloads.length} download requests</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by user or video..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          {/* Status Filter */}
          <div className="flex gap-2 overflow-x-auto">
            {['all', 'pending', 'completed', 'expired', 'failed'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status as any)}
                className={`px-4 py-2.5 rounded-lg font-medium transition-colors whitespace-nowrap ${filterStatus === status
                  ? 'bg-primary text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Downloads Table */}
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">User</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Video</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Quality</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Requested</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Expires</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredDownloads.map((download) => (
                <tr key={download.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-white font-medium">{download.user}</p>
                      <p className="text-gray-400 text-sm">{download.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-white font-medium">{download.video}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-gray-700 text-gray-300 text-xs rounded-full font-medium">
                      {download.quality}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium w-fit capitalize ${getStatusColor(download.status)}`}>
                      {getStatusIcon(download.status)}
                      {download.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-300 text-sm">
                      {new Date(download.requestedAt).toLocaleString()}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-300 text-sm">
                      {download.expiresAt ? new Date(download.expiresAt).toLocaleString() : '-'}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredDownloads.length === 0 && (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-2">No downloads found</div>
            <p className="text-gray-500 text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
