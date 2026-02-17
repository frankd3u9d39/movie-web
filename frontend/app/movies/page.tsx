'use client';

import { useEffect, useState } from 'react';
import { Video, Category } from '@/types';
import { videoApi, categoryApi } from '@/lib/api';
import VideoCard from '@/components/home/VideoCard';

export default function MoviesPage() {
  const [movies, setMovies] = useState<Video[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'latest' | 'rating' | 'a-z'>('popular');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await categoryApi.getAll();
        setCategories(res.data || []);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      try {
        let res;
        if (selectedCategory === 'all') {
          res = await videoApi.search('', { type: 'movie' });
        } else {
          res = await videoApi.getByCategory(selectedCategory);
        }
        setMovies(res.data || []);
      } catch (error) {
        console.error('Error fetching movies:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [selectedCategory]);

  return (
    <div className="pt-20 md:pt-24 min-h-screen px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 md:mb-8 gap-4">
          <h1 className="text-3xl md:text-4xl font-bold text-white">Movies</h1>

          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-gray-800 text-white rounded-md px-3 py-2 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            >
              <option value="popular">Popular</option>
              <option value="latest">Latest</option>
              <option value="rating">Top Rated</option>
              <option value="a-z">Name (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 mb-6 md:mb-8 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full whitespace-nowrap text-sm md:text-base font-medium transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-black ${selectedCategory === 'all'
              ? 'bg-primary text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.slug)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm md:text-base font-medium transition-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-black ${selectedCategory === category.slug
                ? 'bg-primary text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4"></div>
            <p className="text-white text-xl">Loading movies...</p>
          </div>
        ) : movies.length === 0 ? (
          <div className="text-center py-20">
            <div className="mb-6">
              <svg className="h-20 w-20 text-gray-600 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-white mb-2">
              No movies found
            </h3>
            <p className="text-gray-400 mb-6">
              Try selecting a different category
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
            {movies
              .filter(m => m.type === 'movie')
              .sort((a, b) => {
                switch (sortBy) {
                  case 'popular': return (b.views_count || 0) - (a.views_count || 0);
                  case 'latest': return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                  case 'rating': return (b.rating || 0) - (a.rating || 0);
                  case 'a-z': return a.title.localeCompare(b.title);
                  default: return 0;
                }
              })
              .map((movie) => (
                <VideoCard key={movie.id} video={movie} />
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
