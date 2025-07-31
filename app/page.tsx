'use client';

import { useState } from 'react';
import BrandCard from '@/components/BrandCard'; // Import our new component
import Image from 'next/image';

// The Brand type should match the one in BrandCard.tsx and our API response
type Brand = {
  name: string;
  imageUrl: string;
  description: string;
  vibeMatch: string;
  tags: string[];
};

export default function Home() {
  const [query, setQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [results, setResults] = useState<Brand[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setResults([]);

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

      setResults(data.brands);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-6 sm:p-12 bg-gray-50">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 tracking-tight">
          TasteLink 🔗
        </h1>
        <p className="text-lg text-gray-600 mt-4">
          Tell me something you love — an artist, a movie, a book — and I'll find brands that match your vibe.
        </p>
      </div>

      <div className="w-full max-w-2xl mt-8 sticky top-6 z-10 bg-gray-50/80 backdrop-blur-sm p-4 rounded-xl shadow-sm">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g., Blade Runner 2049, Frank Ocean..."
            className="flex-grow rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3"
            disabled={isLoading}
          />
          <button
            type="submit"
            className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? 'Analyzing...' : 'Discover'}
          </button>
        </form>
      </div>

      <div className="mt-8 w-full max-w-2xl">
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {/* --- FINAL UI LOGIC --- */}
        {/* Map over the 'results' array and render a BrandCard for each item */}
        <div className="space-y-6">
          {results.map((brand) => (
            <BrandCard key={brand.name} brand={brand} />
          ))}
        </div>
      </div>
    </main>
  );
}