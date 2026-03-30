'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCities } from '@/lib/prismic';
import { City } from '@/lib/types';

export default function CitySelection() {
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadCities = async () => {
      try {
        // For now, use mock data since Prismic integration is not complete
        const mockCities: City[] = [
          { id: '1', name: 'Chennai' },
          { id: '2', name: 'Bangalore' },
          { id: '3', name: 'Mumbai' },
          { id: '4', name: 'Delhi' },
        ];
        setCities(mockCities);
      } catch (error) {
        console.error('Failed to load cities:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCities();
  }, []);

  const handleCitySelect = (cityId: string) => {
    router.push(`/city/${cityId}/builders`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading cities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Select Your City</h1>
          <p className="text-lg text-gray-600">Choose a city to browse property brochures</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cities.map((city) => (
            <div
              key={city.id}
              onClick={() => handleCitySelect(city.id)}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer p-6 text-center"
            >
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{city.name}</h3>
              <p className="text-gray-600">Explore properties in {city.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}