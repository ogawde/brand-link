import Image from 'next/image';

// Define the shape of the data this component expects
type Brand = {
  name: string;
  imageUrl: string;
  description: string;
  vibeMatch: string;
  tags: string[];
  websiteUrl: string; 
};

// The props for our component
type BrandCardProps = {
  brand: Brand;
};

export default function BrandCard({ brand }: BrandCardProps) {
    const cardContent = (
      <div className="group bg-white/90 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 border border-white/20 h-full">
        {/* Image Section */}
        {brand.imageUrl && (
          <div className="relative h-32 w-full bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent z-10"></div>
            <Image
              src={brand.imageUrl}
              alt={`Logo for ${brand.name}`}
              fill
              className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        )}
        
        {/* Content Section */}
        <div className="p-4">
          {/* Brand Name */}
          <h2 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-indigo-600 transition-colors duration-300 line-clamp-1">
            {brand.name}
          </h2>
          
          {/* Vibe Match Quote */}
          <div className="mb-3 p-2 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border-l-2 border-indigo-400">
            <p className="text-sm text-indigo-700 font-medium italic leading-tight line-clamp-2">
              "{brand.vibeMatch}"
            </p>
          </div>
          
          {/* Description */}
          <p className="text-gray-600 leading-tight mb-3 text-sm line-clamp-2">
            {brand.description}
          </p>
          
          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-3">
            {brand.tags.slice(0, 3).map((tag) => (
              <span 
                key={tag} 
                className="bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 text-xs font-medium px-2 py-0.5 rounded-full border border-indigo-200 hover:from-indigo-200 hover:to-purple-200 transition-all duration-200"
              >
                {tag}
              </span>
            ))}
            {brand.tags.length > 3 && (
              <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-0.5 rounded-full">
                +{brand.tags.length - 3}
              </span>
            )}
          </div>
          
          {/* Visit Website Button */}
          {brand.websiteUrl && (
            <div className="pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Visit website</span>
                <div className="w-4 h-4 bg-indigo-100 rounded-full flex items-center justify-center group-hover:bg-indigo-200 transition-colors duration-200">
                  <svg className="w-2 h-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Hover Effect Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 to-purple-600/0 group-hover:from-indigo-600/5 group-hover:to-purple-600/5 transition-all duration-300 rounded-xl pointer-events-none"></div>
      </div>
    );
  
    // If a website URL exists, wrap the card in a link. Otherwise, just show the card.
    return brand.websiteUrl ? (
      <a 
        href={brand.websiteUrl} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="block relative h-full"
        aria-label={`Visit ${brand.name} website`}
      >
        {cardContent}
      </a>
    ) : (
      <div className="relative h-full">
        {cardContent}
      </div>
    );
  }