'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Search } from 'lucide-react';
import { Video } from '@/types';
import { videoApi } from '@/lib/api';
import VideoCard from '@/components/home/VideoCard';
import Link from 'next/link';

interface SearchModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Video[]>([]);
    const [loading, setLoading] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            setTimeout(() => inputRef.current?.focus(), 100);
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // Debounced search
    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (query.trim()) {
                setLoading(true);
                try {
                    const res = await videoApi.search(query);
                    setResults(res.data || []);
                } catch (error) {
                    console.error('Error searching:', error);
                } finally {
                    setLoading(false);
                }
            } else {
                setResults([]);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [query]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-20 px-4">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/90 backdrop-blur-md transition-opacity"
                onClick={onClose}
            />

            <div className="relative w-full max-w-4xl bg-gray-900 border border-gray-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                {/* Search Header */}
                <div className="flex items-center gap-4 p-4 border-b border-gray-800">
                    <Search className="h-6 w-6 text-gray-400" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search movies, series, genres..."
                        className="flex-1 bg-transparent text-xl text-white placeholder-gray-500 focus:outline-none"
                    />
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Results Area */}
                <div className="max-h-[70vh] overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
                    {loading ? (
                        <div className="text-center py-12">
                            <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-red-600 border-r-transparent"></div>
                        </div>
                    ) : results.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {results.map((video) => (
                                <div key={video.id} onClick={onClose}>
                                    <Link href={`/video/${video.id}`} className="block group">
                                        <div className="relative aspect-[2/3] overflow-hidden rounded-md mb-2">
                                            <img
                                                src={video.poster_url}
                                                alt={video.title}
                                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                                            />
                                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <span className="text-white font-semibold">Play</span>
                                            </div>
                                        </div>
                                        <h3 className="text-sm font-medium text-white truncate group-hover:text-red-500 transition-colors">{video.title}</h3>
                                        <p className="text-xs text-gray-400">{video.release_year}</p>
                                    </Link>
                                </div>
                            ))}
                        </div>
                    ) : query.trim() ? (
                        <div className="text-center py-12 text-gray-400">
                            No results found for "{query}"
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500">
                            Type to start searching...
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
