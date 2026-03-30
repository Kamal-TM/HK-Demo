'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

const COUNTRIES = [
  { code: 'IN', name: 'India', dial: '+91' },
  { code: 'US', name: 'United States', dial: '+1' },
  { code: 'GB', name: 'United Kingdom', dial: '+44' },
  { code: 'CA', name: 'Canada', dial: '+1' },
  { code: 'AU', name: 'Australia', dial: '+61' },
  { code: 'DE', name: 'Germany', dial: '+49' },
  { code: 'FR', name: 'France', dial: '+33' },
  { code: 'JP', name: 'Japan', dial: '+81' },
  { code: 'CN', name: 'China', dial: '+86' },
  { code: 'BR', name: 'Brazil', dial: '+55' },
  { code: 'MX', name: 'Mexico', dial: '+52' },
  { code: 'SG', name: 'Singapore', dial: '+65' },
  { code: 'HK', name: 'Hong Kong', dial: '+852' },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971' },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966' },
];

interface CustomPhoneInputProps {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  error?: string;
  required?: boolean;
}

export default function CustomPhoneInput({ value, onChange, error, required }: CustomPhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const countryDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setIsCountryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = e.target.value.replace(/\D/g, '');
    setPhoneNumber(num);
    const fullNumber = `${selectedCountry.dial}${num}`;
    onChange(fullNumber || undefined);
  };

  const handleCountrySelect = (country: typeof COUNTRIES[0]) => {
    setSelectedCountry(country);
    setIsCountryOpen(false);
    setSearchTerm('');
  };

  const filteredCountries = COUNTRIES.filter(country =>
    country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    country.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className={`flex items-center w-full border rounded-2xl ${error ? 'border-red-500' : 'border-gray-300'}`}>
        {/* Country Selector */}
        <div className="relative" ref={countryDropdownRef}>
          <button
            type="button"
            onClick={() => setIsCountryOpen(!isCountryOpen)}
            className="flex items-center gap-2 px-3 py-3 border-r border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <span className={`fi fi-${selectedCountry.code.toLowerCase()} w-6 h-6`}></span>
            <span className="text-sm font-medium">{selectedCountry.dial}</span>
            <ChevronDown size={16} className={`transition-transform ${isCountryOpen ? 'rotate-180' : ''}`} />
          </button>

          {isCountryOpen && (
            <div className="absolute top-full left-0 mt-1 w-72 bg-white rounded-2xl shadow-lg border border-gray-200 z-50">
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
                    key={country.code}
                    type="button"
                    onClick={() => handleCountrySelect(country)}
                    className={`w-full text-left px-4 py-3 hover:bg-green-50 transition-colors flex justify-between items-center ${
                      selectedCountry.code === country.code ? 'bg-green-100 text-green-700 font-medium' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`fi fi-${country.code.toLowerCase()} w-6 h-6`}></span>
                      <span>{country.name}</span>
                    </div>
                    <span className="text-gray-500">{country.dial}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Phone Input */}
        <input
          type="tel"
          placeholder="Phone number"
          value={phoneNumber}
          onChange={handlePhoneChange}
          required={required}
          className="flex-grow p-3 border-0 focus:outline-none focus:ring-2 focus:ring-green-500 rounded-r-2xl"
        />
      </div>
      {error && <p className="text-red-500 text-xs mt-1 ml-2">{error}</p>}
    </div>
  );
}
