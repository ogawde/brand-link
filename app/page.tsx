'use client';

import { useState } from 'react';
import BrandCard from '@/components/BrandCard';
import Image from 'next/image';

type Brand = {
  name: string;
  imageUrl: string;
  description: string;
  vibeMatch: string;
  tags: string[];
  websiteUrl: string; 
};

type SearchedEntity = {
  name: string;
  imageUrl: string;
};

const CustomLoader = () => (
  <div className="flex flex-col items-center justify-center py-16">
    <div className="relative">
      <div className="w-16 h-16 border-4 border-indigo-200 rounded-full animate-spin">
        <div className="w-16 h-16 border-4 border-transparent border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
      <div className="absolute inset-2 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-full animate-pulse"></div>
      <div className="absolute inset-6 bg-white rounded-full"></div>
    </div>
    <div className="mt-6 text-center">
      <h3 className="text-xl font-semibold text-gray-800 mb-2">Analyzing your vibe...</h3>
      <p className="text-gray-600">Finding brands that match your taste</p>
    </div>
    <div className="flex space-x-1 mt-4">
      <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></div>
      <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
      <div className="w-2 h-2 bg-pink-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
    </div>
  </div>
);

const LoadingSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {[1, 2, 3, 4, 5, 6].map((i) => (
      <div key={i} className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden animate-pulse">
        <div className="h-32 bg-gray-200"></div>
        <div className="p-4">
          <div className="h-6 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 bg-gray-200 rounded mb-3 w-3/4"></div>
          <div className="space-y-1 mb-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
          <div className="flex gap-1">
            <div className="h-5 bg-gray-200 rounded-full w-12"></div>
            <div className="h-5 bg-gray-200 rounded-full w-16"></div>
            <div className="h-5 bg-gray-200 rounded-full w-10"></div>
          </div>
        </div>
      </div>
    ))}
  </div>
);

export default function Home() {
  const [query, setQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [results, setResults] = useState<Brand[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const [searchedEntity, setSearchedEntity] = useState<SearchedEntity | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setResults([]);
    setSearchedEntity(null);
    try {
      const response = await fetch('/api/tastelink', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong. Please try again.');
      }
    
      setSearchedEntity(data.searchedEntity);
      setResults(data.brands);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
     
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/10 to-purple-600/10"></div>
        <div className="relative px-6 py-16 sm:px-12 sm:py-24">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8">
              <h1 className="text-5xl sm:text-7xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent tracking-tight">
                BrandLink 🔗
              </h1>
            </div>
            <p className="text-xl sm:text-2xl text-gray-700 leading-relaxed max-w-3xl mx-auto">
              Tell me something you love — an artist, a movie, a book — and I'll find brands that match your vibe.
            </p>
            <div className="mt-8 flex justify-center">
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                AI-powered brand discovery
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 sm:px-12 -mt-8 relative z-10">
        <div className="mx-auto max-w-2xl">
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g., Blade Runner 2049, Frank Ocean, The Great Gatsby..."
                  className="w-full rounded-xl border-0 bg-white/50 backdrop-blur-sm text-gray-900 placeholder-gray-500 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white p-4 text-lg transition-all duration-200"
                  disabled={isLoading}
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                  <div className="w-5 h-5 border-2 border-gray-300 border-t-indigo-600 rounded-full animate-spin opacity-0 transition-opacity duration-200" 
                       style={{ opacity: isLoading ? 1 : 0 }}></div>
                </div>
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto sm:float-right bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                disabled={isLoading || !query.trim()}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Analyzing your vibe...
                  </span>
                ) : (
                  'Discover Brands'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

    
      <div className="px-6 sm:px-12 py-12">
        <div className="mx-auto max-w-7xl">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                  <span className="text-red-600 text-sm">!</span>
                </div>
                <p className="text-red-800 font-medium">{error}</p>
              </div>
            </div>
          )}
          
          {isLoading && <CustomLoader />}
          
          
          {!isLoading && searchedEntity && (
            <div className="mb-8 text-center">
              <div className="inline-block p-6 border rounded-2xl bg-white/70 backdrop-blur-sm shadow-lg">
                {searchedEntity.imageUrl && (
                  <div className="relative h-32 w-48 mx-auto rounded-lg overflow-hidden mb-4">
                    <Image
                      src={searchedEntity.imageUrl}
                      alt={`Image for ${searchedEntity.name}`}
                      fill
                      className="object-contain"
                    />
                  </div>
                )}
                <p className="text-lg font-semibold text-gray-800">
                  Recommendations for <span className="font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{searchedEntity.name}</span>
                </p>
              </div>
            </div>
          )}

          {!isLoading && results.length > 0 && (
            <div className="space-y-8">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Found {results.length} brand{results.length !== 1 ? 's' : ''} for you
                </h2>
                <p className="text-gray-600">Based on your love for "{query}"</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.slice(0, 6).map((brand) => (
                  <BrandCard key={brand.name} brand={brand} />
                ))}
              </div>
              {results.length > 6 && (
                <div className="text-center pt-4">
                  <p className="text-gray-600 text-sm">
                    Showing 6 of {results.length} brands
                  </p>
                </div>
              )}
            </div>
          )}
          
          {!isLoading && results.length === 0 && !error && searchedEntity && (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-gray-400 text-2xl">🧐</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No brands found</h3>
              <p className="text-gray-600">We found "{searchedEntity.name}" but couldn't find any matching brands.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}