'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { getCountries, getCountryCallingCode } from 'react-phone-number-input';
import en from 'react-phone-number-input/locale/en.json';

interface CountrySelectorProps {
  value: string | undefined;
  onChange: (country: string) => void;
}

export default function CountrySelector({ value, onChange }: CountrySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const countries = getCountries();
  const filteredCountries = countries.filter(country =>
    (en[country as keyof typeof en] || country).toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedCountry = value || 'IN';
  const selectedLabel = en[selectedCountry as keyof typeof en] || selectedCountry;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-3 border border-r-0 border-gray-300 bg-white cursor-pointer rounded-l-2xl hover:bg-gray-50"
      >
        <span className="text-lg">{selectedCountry}</span>
        <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-2xl shadow-lg border border-gray-200 z-50">
          <input
            type="text"
            placeholder="Search country..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border-b border-gray-200 rounded-t-2xl focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <div className="max-h-64 overflow-y-auto">
            {filteredCountries.map((country) => (
              <button
                key={country}
                type="button"
                onClick={() => {
                  onChange(country);
                  setIsOpen(false);
                  setSearchTerm('');
                }}
                className={`w-full text-left px-4 py-2 hover:bg-green-50 transition-colors ${
                  selectedCountry === country ? 'bg-green-100 text-green-700 font-medium' : ''
                }`}
              >
                <span className="font-medium">{en[country as keyof typeof en] || country}</span>
                <span className="text-gray-500 ml-2">+{getCountryCallingCode(country)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
