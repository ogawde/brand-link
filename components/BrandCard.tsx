import Image from 'next/image';

// Define the shape of the data this component expects
type Brand = {
  name: string;
  imageUrl: string;
  description: string;
  vibeMatch: string;
  tags: string[];
};

// The props for our component
type BrandCardProps = {
  brand: Brand;
};

export default function BrandCard({ brand }: BrandCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6 transition-transform duration-300 hover:shadow-2xl hover:-translate-y-1">
      {brand.imageUrl && (
        <div className="relative h-48 w-full">
          <Image
            src={brand.imageUrl}
            alt={`Logo for ${brand.name}`}
            layout="fill"
            objectFit="contain"
            className="p-4"
          />
        </div>
      )}
      <div className="p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{brand.name}</h2>
        
        <p className="text-lg text-indigo-600 font-semibold mb-4 italic">
          "{brand.vibeMatch}"
        </p>

        <p className="text-gray-600 mb-5">
          {brand.description}
        </p>

        <div className="flex flex-wrap gap-2">  
          {brand.tags.slice(0, 5).map((tag) => (
            <span key={tag} className="bg-gray-200 text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}