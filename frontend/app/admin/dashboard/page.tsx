'use client';

import { useEffect, useState } from 'react';
import { Users, Video, Eye, Download, TrendingUp, Clock, Play, Star } from 'lucide-react';
import { adminApi } from '@/lib/api';
import AdminLayout from '@/components/admin/AdminLayout';
import StatCard from '@/components/admin/StatCard';
import Link from 'next/link';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalVideos: 0,
    totalViews: 0,
    totalDownloads: 0,
  });

  const [recentVideos, setRecentVideos] = useState<any[]>([]);
  const [recentUsers, setRecentUsers] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await adminApi.getDashboard();
        const data = res.data; // Access the data property from ApiResponse

        if (data && data.stats) {
          setStats({
            totalUsers: parseInt(usersToString(data.stats.total_users)),
            totalVideos: parseInt(usersToString(data.stats.total_videos)),
            totalViews: parseInt(usersToString(data.stats.total_views || 0)),
            totalDownloads: parseInt(usersToString(data.stats.total_downloads || 0)),
          });
        }

        if (data && data.recent_videos) {
          setRecentVideos(data.recent_videos.map((v: any) => ({
            id: v.id,
            title: v.title,
            type: 'video', // Backend might not send type for all lists, assume video or check field
            views: v.views_count,
            status: 'published', // Backend draft/published
            time: new Date(v.created_at).toLocaleDateString()
          })));
        }

        if (data && data.recent_users) {
          setRecentUsers(data.recent_users.map((u: any) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            subscription: u.subscription_status,
            time: new Date(u.created_at).toLocaleDateString()
          })));
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };

    fetchDashboardData();
  }, []);

  // Helper to handle potential string/number mismatch from PHP
  const usersToString = (val: any) => val ? val.toString() : '0';

  const statCards = [
    { title: 'Total Users', value: stats.totalUsers.toLocaleString(), icon: Users, color: 'bg-blue-500', trend: { value: 12, isPositive: true } },
    { title: 'Total Videos', value: stats.totalVideos.toLocaleString(), icon: Video, color: 'bg-primary', trend: { value: 8, isPositive: true } },
    { title: 'Total Views', value: stats.totalViews.toLocaleString(), icon: Eye, color: 'bg-purple-500', trend: { value: 23, isPositive: true } },
    { title: 'Total Downloads', value: stats.totalDownloads.toLocaleString(), icon: Download, color: 'bg-orange-500', trend: { value: 5, isPositive: false } },
  ];

  return (
    <AdminLayout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">Welcome back! Here's what's happening with your platform.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        {statCards.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Recent Videos */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Recent Videos
            </h2>
            <Link href="/admin/videos" className="text-sm text-primary hover:text-primary/80 font-medium">
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {recentVideos.map((video) => (
              <div key={video.id} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-white font-medium">{video.title}</h3>
                    <span className="px-2 py-0.5 bg-gray-700 text-gray-300 text-xs rounded-full capitalize">
                      {video.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {video.views.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {video.time}
                    </span>
                  </div>
                </div>
                <span className="px-3 py-1 bg-green-500/20 text-green-500 text-xs rounded-full font-medium">
                  {video.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Users */}
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-500" />
              Recent Users
            </h2>
            <Link href="/admin/users" className="text-sm text-primary hover:text-primary/80 font-medium">
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {recentUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors">
                <div className="flex-1">
                  <h3 className="text-white font-medium mb-1">{user.name}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span>{user.email}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {user.time}
                    </span>
                  </div>
                </div>
                <span className={`px-3 py-1 text-xs rounded-full font-medium capitalize ${user.subscription === 'premium' ? 'bg-purple-500/20 text-purple-500' :
                  user.subscription === 'basic' ? 'bg-blue-500/20 text-blue-500' :
                    'bg-gray-500/20 text-gray-500'
                  }`}>
                  {user.subscription}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/admin/videos"
            className="flex items-center gap-3 p-4 bg-primary/10 border border-primary/20 rounded-lg hover:bg-primary/20 transition-all group"
          >
            <div className="bg-primary p-2 rounded-lg group-hover:scale-110 transition-transform">
              <Video className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-medium">Videos</h3>
              <p className="text-gray-400 text-sm">Manage content</p>
            </div>
          </Link>

          <Link
            href="/admin/users"
            className="flex items-center gap-3 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg hover:bg-blue-500/20 transition-all group"
          >
            <div className="bg-blue-500 p-2 rounded-lg group-hover:scale-110 transition-transform">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-medium">Users</h3>
              <p className="text-gray-400 text-sm">Manage members</p>
            </div>
          </Link>

          <Link
            href="/admin/categories"
            className="flex items-center gap-3 p-4 bg-green-500/10 border border-green-500/20 rounded-lg hover:bg-green-500/20 transition-all group"
          >
            <div className="bg-green-500 p-2 rounded-lg group-hover:scale-110 transition-transform">
              <Star className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-medium">Categories</h3>
              <p className="text-gray-400 text-sm">Organize content</p>
            </div>
          </Link>

          <Link
            href="/admin/analytics"
            className="flex items-center gap-3 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg hover:bg-purple-500/20 transition-all group"
          >
            <div className="bg-purple-500 p-2 rounded-lg group-hover:scale-110 transition-transform">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-medium">Analytics</h3>
              <p className="text-gray-400 text-sm">View insights</p>
            </div>
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}
