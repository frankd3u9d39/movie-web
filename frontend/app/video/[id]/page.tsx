'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Video, Episode } from '@/types';
import { videoApi, seriesApi, watchlistApi } from '@/lib/api';
import { getImageUrl, formatDuration } from '@/lib/utils';
import Link from 'next/link';
import { Play, Plus, Check, Download } from 'lucide-react';

export default function VideoDetailPage() {
  const params = useParams();
  const [video, setVideo] = useState<Video | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showTrailer, setShowTrailer] = useState(false);

  // Convert YouTube URL to embed URL
  const getYouTubeEmbedUrl = (url: string): string | null => {
    if (!url) return null;
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/,
      /youtube\.com\/embed\/([^&\s]+)/,
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return `https://www.youtube.com/embed/${match[1]}?autoplay=1&mute=1&controls=1&rel=0`;
      }
    }
    return null;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const videoId = parseInt(params.id as string);
        const videoRes = await videoApi.getById(videoId);
        setVideo(videoRes.data);

        if (videoRes.data.type === 'series' && videoRes.data.series) {
          const episodesRes = await seriesApi.getEpisodes(videoRes.data.series.id, selectedSeason);
          setEpisodes(episodesRes.data || []);
        }
      } catch (error) {
        console.error('Error fetching video:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params.id, selectedSeason]);

  const toggleWatchlist = async () => {
    if (!video) return;

    try {
      if (inWatchlist) {
        await watchlistApi.remove(video.id);
        setInWatchlist(false);
      } else {
        await watchlistApi.add(video.id);
        setInWatchlist(true);
      }
    } catch (error) {
      console.error('Error toggling watchlist:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white text-xl">Video not found</div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen">
      {/* Hero Section */}
      <div className="relative h-[70vh]">
        {showTrailer && video.trailer_url ? (
          <div className="relative h-full w-full">
            <iframe
              src={getYouTubeEmbedUrl(video.trailer_url) || ''}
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
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-8 mx-auto max-w-7xl">
          <h1 className="text-5xl font-bold text-white mb-4">{video.title}</h1>

          <div className="flex items-center gap-4 mb-6 text-sm">
            <span className="text-green-500 font-semibold">
              {Math.round(video.rating * 10)}% Match
            </span>
            <span className="text-white">{video.release_year}</span>
            {video.duration && (
              <span className="text-white">{formatDuration(video.duration)}</span>
            )}
            <span className="border border-gray-400 px-2 py-0.5 text-white">
              {video.age_rating}
            </span>
          </div>

          <div className="flex gap-4">
            <Link
              href={`/watch/${video.id}`}
              className="flex items-center gap-2 bg-white text-black px-8 py-3 rounded-md font-semibold hover:bg-gray-200"
            >
              <Play className="h-5 w-5 fill-current" />
              Play
            </Link>

            {video.download_url && (
              <a
                href={video.download_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-md font-semibold hover:bg-primary/90"
              >
                <Download className="h-5 w-5" />
                Download
              </a>
            )}

            <button
              onClick={toggleWatchlist}
              className="flex items-center gap-2 bg-gray-500/70 text-white px-8 py-3 rounded-md font-semibold hover:bg-gray-500/50"
            >
              {inWatchlist ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
              {inWatchlist ? 'In List' : 'My List'}
            </button>

            {video.trailer_url && (
              <button
                onClick={() => setShowTrailer(!showTrailer)}
                className="flex items-center gap-2 bg-gray-700/70 text-white px-8 py-3 rounded-md font-semibold hover:bg-gray-700/50"
              >
                <Play className="h-5 w-5" />
                {showTrailer ? 'Hide Trailer' : 'Watch Trailer'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <p className="text-lg text-gray-300 mb-6">{video.description}</p>

            {/* Episodes for Series */}
            {video.type === 'series' && video.series && (
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-semibold text-white">Episodes</h2>
                  <select
                    value={selectedSeason}
                    onChange={(e) => setSelectedSeason(parseInt(e.target.value))}
                    className="bg-gray-800 text-white px-4 py-2 rounded-md"
                  >
                    {Array.from({ length: video.series.total_seasons }, (_, i) => i + 1).map((season) => (
                      <option key={season} value={season}>
                        Season {season}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-4">
                  {episodes.map((episode) => (
                    <div key={episode.id} className="flex gap-4 bg-gray-900 rounded-lg p-4 hover:bg-gray-800">
                      <Link
                        href={`/watch/${video.id}?episode=${episode.id}`}
                        className="relative w-40 h-24 flex-shrink-0 cursor-pointer"
                      >
                        <img
                          src={getImageUrl(episode.thumbnail_url)}
                          alt={episode.title}
                          className="w-full h-full object-cover rounded"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 hover:opacity-100 transition-opacity">
                          <Play className="h-8 w-8 text-white" />
                        </div>
                      </Link>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-white font-semibold">
                            {episode.episode_number}. {episode.title}
                          </h3>
                          <div className="flex items-center gap-3">
                            <span className="text-gray-400 text-sm">{formatDuration(episode.duration)}</span>
                            {episode.download_url && (
                              <a
                                href={episode.download_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-primary hover:text-primary/80 transition-colors"
                                title="Download episode"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Download className="h-4 w-4" />
                                <span className="text-xs font-medium">Download</span>
                              </a>
                            )}
                          </div>
                        </div>
                        <p className="text-gray-400 text-sm">{episode.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <div className="space-y-4 text-sm">
              {video.categories && video.categories.length > 0 && (
                <div>
                  <span className="text-gray-400">Genres: </span>
                  <span className="text-white">
                    {video.categories.map((cat) => cat.name).join(', ')}
                  </span>
                </div>
              )}

              {video.imdb_rating && (
                <div>
                  <span className="text-gray-400">IMDB Rating: </span>
                  <span className="text-white">{video.imdb_rating}/10</span>
                </div>
              )}

              <div>
                <span className="text-gray-400">Views: </span>
                <span className="text-white">{video.views_count.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
