'use client';

import { Video } from '@/types';
import { getImageUrl } from '@/lib/utils';
import Link from 'next/link';
import { Play, Plus, ChevronDown, Star } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface VideoCardProps {
  video: Video;
  onAddToWatchlist?: (videoId: number) => void;
}

export default function VideoCard({ video, onAddToWatchlist }: VideoCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [expandDirection, setExpandDirection] = useState<'left' | 'right'>('left');
  const cardRef = useRef<HTMLDivElement>(null);

  // Detect card position and adjust expansion direction
  useEffect(() => {
    if (isHovered && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const isNearRightEdge = window.innerWidth - rect.right < 250;
      setExpandDirection(isNearRightEdge ? 'right' : 'left');
    }
  }, [isHovered]);

  return (
    <div 
      ref={cardRef}
      className="group relative transition-all duration-300 ease-in-out"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      tabIndex={0}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      role="article"
      aria-label={`${video.title} - ${video.type}`}
    >
      <Link href={`/video/${video.id}`}>
        <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-gray-900">
          <img
            src={getImageUrl(video.poster_url)}
            alt={video.title}
            className="h-full w-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:brightness-75"
            loading="lazy"
          />
          
          {/* Rating Badge */}
          <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded-md flex items-center gap-1">
            <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" aria-hidden="true" />
            <span className="text-white text-xs font-semibold">
              {video.rating ? video.rating.toFixed(1) : 'N/A'}
            </span>
          </div>

          {/* Play Overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <div className="transform scale-75 group-hover:scale-100 group-focus:scale-100 transition-transform duration-300">
              <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
                <Play className="h-8 w-8 text-white fill-white" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Bottom Info on Poster */}
          <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black via-black/80 to-transparent opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity duration-300">
            <h3 className="text-white font-semibold text-sm mb-1 line-clamp-1">
              {video.title}
            </h3>
          </div>
        </div>
      </Link>

      {/* Expanded Info Card (appears on hover) */}
      <div 
        className={`absolute top-full ${expandDirection === 'right' ? 'right-0' : 'left-0'} w-full bg-zinc-900 rounded-b-md shadow-2xl transition-all duration-300 z-20 ${
          isHovered ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'
        }`}
        role="complementary"
        aria-label={`Additional information about ${video.title}`}
      >
        <div className="p-4">
          <h3 className="font-semibold text-white mb-2 text-sm">{video.title}</h3>
          
          {/* Action Buttons - Simplified to 3 buttons */}
          <div className="flex items-center gap-2 mb-3">
            <Link
              href={`/watch/${video.id}`}
              className="flex items-center justify-center bg-white text-black rounded-full h-8 w-8 hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-zinc-900"
              title="Play"
              aria-label={`Play ${video.title}`}
            >
              <Play className="h-4 w-4 fill-current" />
            </Link>
            
            <button 
              onClick={() => onAddToWatchlist?.(video.id)}
              className="flex items-center justify-center border-2 border-gray-400 text-white rounded-full h-8 w-8 hover:border-white transition-colors focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-zinc-900"
              title="Add to Watchlist"
              aria-label={`Add ${video.title} to watchlist`}
            >
              <Plus className="h-4 w-4" />
            </button>
            
            <Link
              href={`/video/${video.id}`}
              className="flex items-center justify-center border-2 border-gray-400 text-white rounded-full h-8 w-8 hover:border-white ml-auto transition-colors focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-zinc-900"
              title="More Info"
              aria-label={`More info about ${video.title}`}
            >
              <ChevronDown className="h-4 w-4" />
            </Link>
          </div>

          {/* Meta Info */}
          <div className="flex items-center gap-2 text-xs mb-2">
            <span className="text-green-500 font-semibold">
              {Math.round((video.rating || 0) * 10)}% Match
            </span>
            <span className="text-gray-400">{video.release_year}</span>
            {video.age_rating && (
              <span className="border border-gray-500 px-1.5 py-0.5 text-gray-300 text-[10px]">
                {video.age_rating}
              </span>
            )}
          </div>

          {/* Categories */}
          {video.categories && video.categories.length > 0 && (
            <div className="flex flex-wrap gap-1 text-xs text-gray-400">
              {video.categories.slice(0, 3).map((cat, idx) => (
                <span key={cat.id}>
                  {cat.name}
                  {idx < Math.min(video.categories!.length, 3) - 1 && ' •'}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
