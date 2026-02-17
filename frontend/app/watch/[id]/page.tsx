'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Video } from '@/types';
import { videoApi, watchHistoryApi } from '@/lib/api';
import VideoPlayer from '@/components/video/VideoPlayer';
import { ArrowLeft } from 'lucide-react';

export default function WatchPage() {
  const params = useParams();
  const router = useRouter();
  const [video, setVideo] = useState<Video | null>(null);
  const [streamingUrl, setStreamingUrl] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const videoId = parseInt(params.id as string);
        const videoRes = await videoApi.getById(videoId);
        setVideo(videoRes.data);

        // Get streaming URL
        const streamRes = await videoApi.getStreamingUrl(videoId, '1080p');
        setStreamingUrl(streamRes.data.url);
      } catch (error) {
        console.error('Error fetching video:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [params.id]);

  const handleProgress = async (progress: number, duration: number) => {
    if (video) {
      try {
        await watchHistoryApi.update(video.id, null, Math.floor(progress), Math.floor(duration));
      } catch (error) {
        console.error('Error updating watch history:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!video || !streamingUrl) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="text-white text-xl">Video not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="fixed top-4 left-4 z-50">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 bg-black/50 hover:bg-black/70 text-white px-4 py-2 rounded-md"
        >
          <ArrowLeft className="h-5 w-5" />
          Back
        </button>
      </div>

      <VideoPlayer
        src={streamingUrl}
        poster={video.backdrop_url}
        onProgress={handleProgress}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-white mb-4">{video.title}</h1>
        <p className="text-gray-300 mb-4">{video.description}</p>
        
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <span>{video.release_year}</span>
          {video.duration && <span>{Math.floor(video.duration / 60)}h {video.duration % 60}m</span>}
          <span className="border border-gray-600 px-2 py-0.5">{video.age_rating}</span>
        </div>
      </div>
    </div>
  );
}
