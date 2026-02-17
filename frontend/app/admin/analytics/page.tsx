'use client';

import { BarChart3, TrendingUp, Users, Video, Eye, Download, Calendar } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import StatCard from '@/components/admin/StatCard';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';


export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState([
    { title: 'Daily Active Users', value: '0', icon: Users, color: 'bg-blue-500', trend: { value: 0, isPositive: true } },
    { title: 'New Videos This Month', value: '0', icon: Video, color: 'bg-primary', trend: { value: 0, isPositive: true } },
    { title: 'Total Views Today', value: '0', icon: Eye, color: 'bg-purple-500', trend: { value: 0, isPositive: true } },
    { title: 'Downloads Today', value: '0', icon: Download, color: 'bg-orange-500', trend: { value: 0, isPositive: false } },
  ]);
  const [topVideos, setTopVideos] = useState<any[]>([]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await adminApi.getAnalytics();
        const data = res.data;
        if (data && data.stats) {
          setStats([
            { title: 'Daily Active Users', value: data.stats.daily_active_users.toString(), icon: Users, color: 'bg-blue-500', trend: { value: 0, isPositive: true } },
            { title: 'New Videos This Month', value: data.stats.new_videos_month.toString(), icon: Video, color: 'bg-primary', trend: { value: 0, isPositive: true } },
            { title: 'Total Views Today', value: data.stats.views_today.toString(), icon: Eye, color: 'bg-purple-500', trend: { value: 0, isPositive: true } },
            { title: 'Downloads Today', value: data.stats.downloads_today.toString(), icon: Download, color: 'bg-orange-500', trend: { value: 0, isPositive: false } },
          ]);
        }
        if (data && data.top_videos) {
          setTopVideos(data.top_videos);
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <AdminLayout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Analytics</h1>
        <p className="text-gray-400">Track your platform's performance and user engagement</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Charts Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Views Chart */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              Views Over Time
            </h2>
            <select className="bg-gray-800 border border-gray-700 text-white px-3 py-1.5 rounded-lg text-sm">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>
          <div className="h-64 flex items-end justify-between gap-2 bg-gray-800/50 rounded-lg p-6">
            {[45, 52, 58, 63, 71, 78, 85].map((height, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-lg transition-all hover:opacity-80" style={{ height: `${height}%` }} />
                <span className="text-xs text-gray-500">Day {index + 1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* User Growth Chart */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              User Growth
            </h2>
            <select className="bg-gray-800 border border-gray-700 text-white px-3 py-1.5 rounded-lg text-sm">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>
          <div className="h-64 flex items-end justify-between gap-2 bg-gray-800/50 rounded-lg p-6">
            {[65, 78, 45, 89, 92, 67, 85].map((height, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all hover:opacity-80" style={{ height: `${height}%` }} />
                <span className="text-xs text-gray-500">Day {index + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Videos */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            Top Videos This Week
          </h2>
          <div className="space-y-4">
            {topVideos.map((video, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-bold text-gray-600">#{index + 1}</span>
                  <div>
                    <h3 className="text-white font-medium">{video.title}</h3>
                    <p className="text-gray-400 text-sm">{video.views.toLocaleString()} views</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Categories */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-green-500" />
            Popular Categories
          </h2>
          <div className="space-y-4">
            {[
              { name: 'Action', videos: 120, percentage: 85 },
              { name: 'Drama', videos: 98, percentage: 72 },
              { name: 'Comedy', videos: 87, percentage: 65 },
              { name: 'Thriller', videos: 76, percentage: 58 },
              { name: 'Sci-Fi', videos: 65, percentage: 48 },
            ].map((category, index) => (
              <div key={index} className="p-4 bg-gray-800/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-white font-medium">{category.name}</h3>
                  <span className="text-gray-400 text-sm">{category.videos} videos</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-primary to-purple-600 h-2 rounded-full transition-all"
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
