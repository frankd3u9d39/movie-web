'use client';

import { Video } from '@/types';
import { Play, Info, Plus, Check, Volume2, VolumeX } from 'lucide-react';
import { getImageUrl, truncateText } from '@/lib/utils';
import Link from 'next/link';
import { useState, useEffect } from 'react';

interface HeroBannerProps {
  video: Video;
  onAddToWatchlist?: (videoId: number) => void;
  inWatchlist?: boolean;
}

// Convert YouTube URL to embed URL
function getYouTubeEmbedUrl(url: string, muted: boolean): string | null {
  if (!url) return null;

  // Extract video ID from various YouTube URL formats
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/,
    /youtube\.com\/embed\/([^&\s]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      const videoId = match[1];
      const muteParam = muted ? '1' : '0';
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=${muteParam}&controls=0&loop=1&playlist=${videoId}&modestbranding=1&rel=0&showinfo=0&disablekb=1&fs=0&iv_load_policy=3`;
    }
  }

  return null;
}

export default function HeroBanner({ video, onAddToWatchlist, inWatchlist = false }: HeroBannerProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [showTrailer, setShowTrailer] = useState(false);
  const embedUrl = video.trailer_url ? getYouTubeEmbedUrl(video.trailer_url, isMuted) : null;

  useEffect(() => {
    // Auto-play trailer after 2 seconds if available
    if (video.trailer_url) {
      const timer = setTimeout(() => {
        setShowTrailer(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [video.trailer_url]);

  return (
    <div className="relative min-h-[65vh] sm:min-h-[70vh] md:min-h-[75vh] lg:min-h-[85vh] w-full pt-16">
      {/* Background - Either Trailer Video or Image */}
      <div className="absolute inset-0 bg-gray-900">
        {showTrailer && embedUrl ? (
          <div className="relative h-full w-full">
            <iframe
              key={isMuted ? 'muted' : 'unmuted'}
              src={embedUrl}
              className="absolute inset-0 h-full w-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
              title="Video trailer"
              style={{ border: 'none' }}
            />
          </div>
        ) : (
          <img
            src={getImageUrl(video.backdrop_url)}
            alt={video.title}
            className="h-full w-full object-cover"
          />
        )}
        {/* Multiple gradient overlays for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black" />
      </div>

      {/* Content */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-full flex items-center pt-4 sm:pt-8">
        <div className="max-w-2xl pb-16 sm:pb-20 md:pb-24 lg:pb-28">
          {/* Featured Badge */}
          {video.is_featured && (
            <div className="flex items-center gap-2 mb-3 md:mb-4">
              <div className="bg-primary px-3 py-1 rounded text-white text-xs font-bold uppercase tracking-wider">
                Featured
              </div>
            </div>
          )}

          {/* Title with animation */}
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-3 sm:mb-4 md:mb-6 drop-shadow-2xl animate-fade-in leading-tight">
            {video.title}
          </h1>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4 md:mb-6 text-xs sm:text-sm">
            <span className="text-green-400 font-bold text-sm sm:text-base md:text-lg drop-shadow-lg">
              {Math.round((video.rating || 0) * 10)}% Match
            </span>
            <span className="text-white font-semibold drop-shadow-lg">{video.release_year}</span>
            {video.duration && (
              <span className="text-white drop-shadow-lg">
                {Math.floor(video.duration / 60)}h {video.duration % 60}m
              </span>
            )}
            {video.age_rating && (
              <span className="border border-gray-300 px-1.5 sm:px-2 py-0.5 sm:py-1 text-white font-semibold drop-shadow-lg text-xs">
                {video.age_rating}
              </span>
            )}
            {video.imdb_rating && (
              <div className="flex items-center gap-1 bg-yellow-500/20 backdrop-blur-sm px-2 py-1 rounded">
                <span className="text-yellow-500 font-bold text-sm">★</span>
                <span className="text-white font-semibold text-xs sm:text-sm">{video.imdb_rating}</span>
              </div>
            )}
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm md:text-base lg:text-lg text-gray-100 mb-4 sm:mb-6 md:mb-8 leading-relaxed drop-shadow-lg max-w-xl line-clamp-2 sm:line-clamp-3">
            {truncateText(video.description, 180)}
          </p>

          {/* Categories */}
          {video.categories && video.categories.length > 0 && (
            <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-4 sm:mb-6 md:mb-8">
              {video.categories.slice(0, 3).map((category) => (
                <span
                  key={category.id}
                  className="bg-white/10 backdrop-blur-sm text-white px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-medium"
                >
                  {category.name}
                </span>
              ))}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-row flex-wrap gap-2 sm:gap-3 md:gap-4">
            <Link
              href={`/watch/${video.id}`}
              className="flex items-center justify-center gap-1.5 sm:gap-2 md:gap-3 bg-white text-black px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 rounded text-sm sm:text-base md:text-lg font-bold hover:bg-gray-200 transition-all transform hover:scale-105 shadow-xl focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black"
              aria-label={`Play ${video.title}`}
            >
              <Play className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 fill-current" />
              Play
            </Link>

            <Link
              href={`/video/${video.id}`}
              className="flex items-center justify-center gap-1.5 sm:gap-2 md:gap-3 bg-gray-500/70 backdrop-blur-sm text-white px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 rounded text-sm sm:text-base md:text-lg font-bold hover:bg-gray-500/90 transition-all transform hover:scale-105 shadow-xl focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-black"
              aria-label={`More info about ${video.title}`}
            >
              <Info className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
              More Info
            </Link>

            <button
              onClick={() => onAddToWatchlist?.(video.id)}
              className="flex items-center justify-center bg-transparent border-2 border-white/50 text-white rounded-full h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 hover:border-white hover:bg-white/10 transition-all transform hover:scale-105 shadow-xl focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black"
              title={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
              aria-label={inWatchlist ? `Remove ${video.title} from watchlist` : `Add ${video.title} to watchlist`}
            >
              {inWatchlist ? <Check className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" /> : <Plus className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mute/Unmute Button (if trailer available) */}
      {embedUrl && showTrailer && (
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="absolute bottom-20 sm:bottom-24 md:bottom-32 right-4 sm:right-6 md:right-8 bg-black/50 backdrop-blur-sm border-2 border-white/50 text-white rounded-full h-9 w-9 sm:h-10 sm:w-10 md:h-12 md:w-12 flex items-center justify-center hover:border-white hover:bg-black/70 transition-all focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black z-10"
          aria-label={isMuted ? 'Unmute trailer' : 'Mute trailer'}
        >
          {isMuted ? <VolumeX className="h-4 w-4 md:h-5 md:w-5" /> : <Volume2 className="h-4 w-4 md:h-5 md:w-5" />}
        </button>
      )}

      {/* Bottom Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-20 sm:h-24 md:h-32 bg-gradient-to-t from-black to-transparent" />
    </div>
  );
}
