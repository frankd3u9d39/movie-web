'use client';

import { useEffect, useState } from 'react';
import { Video } from '@/types';
import HeroBanner from '@/components/home/HeroBanner';
import VideoRow from '@/components/home/VideoRow';
import { videoApi, categoryApi, watchlistApi } from '@/lib/api';
import { Flame, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const [featuredVideo, setFeaturedVideo] = useState<Video | null>(null);
  const [trendingVideos, setTrendingVideos] = useState<Video[]>([]);
  const [categoryVideos, setCategoryVideos] = useState<{ [key: string]: Video[] }>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch featured video
        const featuredRes = await videoApi.getFeatured();
        if (featuredRes.data && featuredRes.data.length > 0) {
          setFeaturedVideo(featuredRes.data[0]);
        }

        // Fetch trending videos
        const trendingRes = await videoApi.getTrending();
        setTrendingVideos(trendingRes.data || []);

        // Fetch categories and their videos
        const categoriesRes = await categoryApi.getAll();
        const categoryData: { [key: string]: Video[] } = {};
        for (const category of (categoriesRes.data || []).slice(0, 6)) {
          const videosRes = await videoApi.getByCategory(category.slug);
          categoryData[category.name] = videosRes.data || [];
        }
        setCategoryVideos(categoryData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAddToWatchlist = async (videoId: number) => {
    try {
      await watchlistApi.add(videoId);
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4"></div>
          <p className="text-white text-xl">Loading amazing content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black min-h-screen">
      {/* Hero Banner */}
      {featuredVideo && (
        <HeroBanner
          video={featuredVideo}
          onAddToWatchlist={handleAddToWatchlist}
        />
      )}

      {/* Content Rows */}
      <div className="relative -mt-16 sm:-mt-20 md:-mt-22 lg:-mt-26 z-10 pb-16">
        {/* Trending Now */}
        {trendingVideos.length > 0 && (
          <div className="mb-6 md:mb-8">
            <div className="flex items-center gap-2 md:gap-3 px-4 sm:px-6 lg:px-8 mb-3 md:mb-4">
              <Flame className="h-5 w-5 md:h-6 md:w-6 text-primary flex-shrink-0" />
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white">Trending Now</h2>
            </div>
            <VideoRow title="" videos={trendingVideos.slice(10, 20)} />
          </div>
        )}

        {/* Category Rows - Show first 5 categories */}
        {Object.entries(categoryVideos).slice(0, 5).map(([categoryName, videos]) => (
          videos.length > 0 && (
            <div key={categoryName} className="mb-6 md:mb-8">
              <VideoRow title={categoryName} videos={videos} />
            </div>
          )
        ))}

        {/* Popular on VODFLIX - Top 10 with Numbers */}
        {trendingVideos.length > 0 && (
          <div className="px-4 sm:px-6 lg:px-8 mt-8 md:mt-12">
            <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
              <TrendingUp className="h-5 w-5 md:h-6 md:w-6 text-blue-500 flex-shrink-0" />
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white">Top 10 on VODFLIX</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
              {trendingVideos.slice(0, 10).map((video, index) => (
                <div key={video.id} className="relative group">
                  <div className="absolute -left-1 sm:-left-2 top-0 z-10">
                    <span className="text-5xl sm:text-6xl md:text-8xl font-black text-gray-800 group-hover:text-gray-700 transition-colors" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>
                      {index + 1}
                    </span>
                  </div>
                  <div className="relative ml-5 sm:ml-6 md:ml-8">
                    <Link href={`/video/${video.id}`}>
                      <img
                        src={video.poster_url}
                        alt={video.title}
                        className="w-full aspect-[2/3] object-cover rounded-md group-hover:scale-105 transition-transform"
                        loading="lazy"
                      />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
