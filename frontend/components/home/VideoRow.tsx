'use client';

import { Video } from '@/types';
import VideoCard from './VideoCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';

interface VideoRowProps {
  title: string;
  videos: Video[];
}

export default function VideoRow({ title, videos }: VideoRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const scrollAmount = direction === 'left' ? -800 : 800;
      rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      
      setTimeout(() => {
        if (rowRef.current) {
          setShowLeftArrow(rowRef.current.scrollLeft > 0);
          setShowRightArrow(
            rowRef.current.scrollLeft < rowRef.current.scrollWidth - rowRef.current.clientWidth
          );
        }
      }, 300);
    }
  };

  return (
    <div className="mb-8 group/row">
      {title && (
        <h2 className="text-lg md:text-2xl font-semibold text-white mb-4 px-4 sm:px-6 lg:px-8">
          {title}
        </h2>
      )}

      <div className="relative">
        {/* Left Arrow */}
        {showLeftArrow && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-0 bottom-0 z-20 w-8 md:w-12 bg-black/50 flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-black"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-6 w-6 md:h-8 md:w-8 text-white" />
          </button>
        )}

        {/* Video Cards */}
        <div
          ref={rowRef}
          className="flex gap-2 overflow-x-scroll scrollbar-hide px-4 sm:px-6 lg:px-8 pb-8"
        >
          {videos.map((video) => (
            <div key={video.id} className="min-w-[150px] sm:min-w-[200px] md:min-w-[250px] lg:min-w-[280px]">
              <VideoCard video={video} />
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        {showRightArrow && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-0 bottom-0 z-20 w-8 md:w-12 bg-black/50 flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-black"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-6 w-6 md:h-8 md:w-8 text-white" />
          </button>
        )}
      </div>
    </div>
  );
}
