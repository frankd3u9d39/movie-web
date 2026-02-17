'use client';

import { useEffect, useState } from 'react';
import { Download } from '@/types';
import { downloadApi } from '@/lib/api';
import { getImageUrl, formatDate } from '@/lib/utils';
import { Download as DownloadIcon, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function DownloadsPage() {
  const [downloads, setDownloads] = useState<Download[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDownloads = async () => {
      try {
        const res = await downloadApi.getAll();
        setDownloads(res.data || []);
      } catch (error) {
        console.error('Error fetching downloads:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDownloads();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'expired':
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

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
        <h1 className="text-4xl font-bold text-white mb-8">My Downloads</h1>

        {downloads.length === 0 ? (
          <div className="text-center py-16">
            <DownloadIcon className="h-16 w-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No downloads yet</p>
            <p className="text-gray-500 mt-2">Download videos to watch offline</p>
          </div>
        ) : (
          <div className="space-y-4">
            {downloads.map((download) => (
              <div key={download.id} className="bg-gray-900 rounded-lg p-4 flex items-center gap-4">
                {download.video && (
                  <>
                    <img
                      src={getImageUrl(download.video.poster_url)}
                      alt={download.video.title}
                      className="w-32 h-20 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h3 className="text-white font-semibold mb-1">{download.video.title}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span>Quality: {download.video_file?.quality}</span>
                        <span>•</span>
                        <span>{formatDate(download.created_at)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {getStatusIcon(download.status)}
                      {download.status === 'pending' && download.download_url && (
                        <a
                          href={download.download_url}
                          download
                          className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90"
                        >
                          Download
                        </a>
                      )}
                      {download.status === 'expired' && (
                        <span className="text-red-500 text-sm">Expired</span>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
