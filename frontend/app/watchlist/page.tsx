'use client';

import { useEffect, useState } from 'react';
import { Watchlist } from '@/types';
import { watchlistApi } from '@/lib/api';
import VideoCard from '@/components/home/VideoCard';

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState<Watchlist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        const res = await watchlistApi.getAll();
        setWatchlist(res.data || []);
      } catch (error) {
        console.error('Error fetching watchlist:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlist();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen pt-16">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="pt-24 min-h-screen px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-4xl font-bold text-white mb-8">My Watchlist</h1>

        {watchlist.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg">Your watchlist is empty</p>
            <p className="text-gray-500 mt-2">Add videos to your watchlist to watch them later</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {watchlist.map((item) => item.video && (
              <VideoCard key={item.id} video={item.video} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
