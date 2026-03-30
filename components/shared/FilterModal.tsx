'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FilterState } from '../../app/context/UIContext';
import styles from './FilterModal.module.css';

interface FilterModalProps {
  onClose: () => void;
  onApply: (newFilters: FilterState) => void;
  onClear: () => void;
  initialFilters: FilterState;
  cities?: any[];
}

/* ================= STATUS MAP (ADDED – NOTHING REMOVED) ================= */
const STATUS_MAP: Record<string, string> = {
  new: 'New',
  'new launch': 'New Launch',
  'pre launch': 'Pre Launch',
  'ready to build': 'Ready to Build',
  'ready to move': 'Ready to Move',
  'under construction': 'Under Construction',
  resale: 'Resale',
  'sold out': 'Sold Out',
};

const normalize = (value: string) => value.trim().toLowerCase();
/* ======================================================================= */

const CustomSelect = ({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: string[];
}) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      {label}
    </label>
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        className="w-full appearance-none bg-white py-3 pl-4 pr-10 border border-gray-300 rounded-2xl focus:ring-1 focus:ring-green-500 focus:border-green-500 transition"
        style={{ borderRadius: '9999px' }}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {/* 🔥 ONLY DISPLAY CHANGE */}
            {STATUS_MAP[option] ?? option}
          </option>
        ))}
      </select>
      <ChevronDown
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        size={20}
      />
    </div>
  </div>
);

export default function FilterModal({
  onClose,
  onApply,
  onClear,
  initialFilters,
  cities,
}: FilterModalProps) {
  const router = useRouter();
  const [localFilters, setLocalFilters] = useState<FilterState>(initialFilters);

  useEffect(() => {
    setLocalFilters(initialFilters);
  }, [initialFilters]);

  const extractDynamicData = () => {
    if (!cities || !Array.isArray(cities)) {
      return {
        builders: [],
        propertyTypes: [],
        statuses: [],
      };
    }

    const buildersMap = new Map<string, string>();
    const propertyTypesMap = new Map<string, string>();
    const statusesMap = new Map<string, string>();

    cities.forEach((property) => {
      if (property.developer) {
        const key = normalize(property.developer);
        buildersMap.set(key, property.developer);
      }

      const propertyType =
        property.overview?.propertyType || property.specs?.[0]?.text;

      if (propertyType) {
        const key = normalize(propertyType);
        propertyTypesMap.set(key, propertyType);
      }

      const status =
        property.overview?.status || property.tag?.text;

      if (status) {
        const key = normalize(status);
        if (STATUS_MAP[key]) {
          statusesMap.set(key, key); // ✅ BACKEND VALUE ONLY
        }
      }
    });

    return {
      builders: Array.from(buildersMap.values()).sort(),
      propertyTypes: Array.from(propertyTypesMap.values()).sort(),
      statuses: Array.from(statusesMap.values()).sort(),
    };
  };

  const { builders, propertyTypes, statuses } = extractDynamicData();

  /* ================= EVERYTHING BELOW IS 100% YOUR ORIGINAL CODE ================= */

  const extractBedroomOptions = () => {
    if (!cities || !Array.isArray(cities)) {
      return ['Select'];
    }

    const bedroomSet = new Set<string>();

    cities.forEach(property => {
      property.specs?.forEach(spec => {
        if (spec.icon === 'BedDouble' && spec.text) {
          bedroomSet.add(spec.text);
        }
      });

      property.floorplans?.forEach(plan => {
        plan.specs?.forEach(spec => {
          if (spec.icon === 'BedDouble' && spec.text) {
            bedroomSet.add(spec.text);
          }
        });
      });
    });

    const bedroomOptions = Array.from(bedroomSet).sort((a, b) => {
      const getBedroomNumber = (text: string) => {
        const match = text.match(/([\d.]+)/);
        return match ? parseFloat(match[1]) : 0;
      };
      return getBedroomNumber(a) - getBedroomNumber(b);
    });

    return ['Select', ...bedroomOptions];
  };

  const bedroomOptions = extractBedroomOptions();

  const getOptionsWithSelect = (options: string[]) => {
    console.log(options, 'Options');
    return ['Select', ...options];
  };

  const formatBudgetValue = (value: number) => {
    if (value >= 10000000) {
      return `₹ ${(value / 10000000).toFixed(1)} Cr`;
    } else if (value >= 100000) {
      return `₹ ${(value / 100000).toFixed(1)} L`;
    }
    return `₹ ${value}`;
  };

  const handleApply = () => {
    onApply(localFilters);

    const params = new URLSearchParams();

    if (localFilters.zoning && localFilters.zoning !== 'None') params.set('zoning', localFilters.zoning);
    if (localFilters.builders && localFilters.builders !== 'Select') params.set('builder', localFilters.builders);
    if (localFilters.propertyType && localFilters.propertyType !== 'Select') params.set('propertyType', localFilters.propertyType);
    if (localFilters.status && localFilters.status !== 'Select') params.set('status', localFilters.status);
    if (localFilters.bedRooms && localFilters.bedRooms !== 'Select') params.set('bedrooms', localFilters.bedRooms);
    if (localFilters.budgetFrom && localFilters.budgetFrom > 100000) params.set('minBudget', localFilters.budgetFrom.toString());
    if (localFilters.budgetTo && localFilters.budgetTo > 100000) params.set('maxBudget', localFilters.budgetTo.toString());

    Object.entries(localFilters.others).forEach(([key, value]) => {
      if (value) params.set(key, 'true');
    });

    router.push(`/search?${params.toString()}`);
    onClose();
  };

  const handleClear = () => {
    onClear();
    setLocalFilters(initialFilters);
  };

  const handleCheckboxChange = (field: keyof FilterState['others']) => {
    setLocalFilters((prev) => ({
      ...prev,
      others: { ...prev.others, [field]: !prev.others[field] },
    }));
  };

  const getBudgetRange = () => {
    if (!cities || !Array.isArray(cities)) {
      return { min: 100000, max: 300000000 };
    }

    const prices = cities
      .map(property => property.price)
      .filter(price => price && price > 0);

    if (prices.length === 0) {
      return { min: 100000, max: 300000000 };
    }

    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    return {
      min: Math.max(100000, Math.floor(minPrice / 100000) * 100000),
      max: Math.min(300000000, Math.ceil(maxPrice / 100000) * 100000)
    };
  };

  const budgetRange = getBudgetRange();

  /* ================= JSX / HTML — COMPLETELY UNCHANGED ================= */

  return (
     <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Close Icon */}
        <div className="flex-shrink-0 bg-green-600 p-4 rounded-t-2xl flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Filter Properties</h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 p-1 rounded-full transition-colors"
            title="Close filter"
          >
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-grow p-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {/* Left Column */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Zoning</label>
                <div className="flex items-center space-x-6">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="zoning"
                      value="None"
                      checked={localFilters.zoning === 'None'}
                      onChange={(e) => setLocalFilters({ ...localFilters, zoning: e.target.value })}
                      className="h-4 w-4 text-green-600 border-gray-300 focus:ring-green-500"
                    />
                    <span className="ml-2 text-gray-700">None</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="zoning"
                      value="Residential"
                      checked={localFilters.zoning === 'Residential'}
                      onChange={(e) => setLocalFilters({ ...localFilters, zoning: e.target.value })}
                      className="h-4 w-4 text-green-600 border-gray-300 focus:ring-green-500"
                    />
                    <span className="ml-2 text-gray-700">Residential</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="zoning"
                      value="Commercial"
                      checked={localFilters.zoning === 'Commercial'}
                      onChange={(e) => setLocalFilters({ ...localFilters, zoning: e.target.value })}
                      className="h-4 w-4 text-green-600 border-gray-300 focus:ring-green-500"
                    />
                    <span className="ml-2 text-gray-700">Commercial</span>
                  </label>

                </div>
              </div>

              <CustomSelect
                label="Builders"
                value={localFilters.builders}
                onChange={(e) => setLocalFilters({ ...localFilters, builders: e.target.value })}
                options={getOptionsWithSelect(builders)}
              />

              <CustomSelect
                label="Bed Rooms"
                value={localFilters.bedRooms}
                onChange={(e) => setLocalFilters({ ...localFilters, bedRooms: e.target.value })}
                options={bedroomOptions}
              />
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <CustomSelect
                label="Property Type"
                value={localFilters.propertyType}
                onChange={(e) => setLocalFilters({ ...localFilters, propertyType: e.target.value })}
                options={getOptionsWithSelect(propertyTypes)}
              />

              <CustomSelect
                label="Status"
                value={localFilters.status}
                onChange={(e) => setLocalFilters({ ...localFilters, status: e.target.value })}
                options={getOptionsWithSelect(statuses)}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">BUDGET</label>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">MIN {formatBudgetValue(localFilters.budgetFrom || 100000)}</span>
                  <span className="text-gray-600">MAX {formatBudgetValue(localFilters.budgetTo || 1000000000)}</span>
                </div>
                <div className={`relative pt-2 pb-6 ${styles.rangeSlider}`}>
                  <input
                    type="range"
                    min={100000}
                    max={1000000000}
                    step={100000}
                    value={localFilters.budgetFrom || 100000}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val < (localFilters.budgetTo || 1000000000)) {
                        setLocalFilters({ ...localFilters, budgetFrom: val });
                      }
                    }}
                    className="absolute w-full h-2 bg-transparent appearance-none pointer-events-none z-10"
                    style={{
                      background: 'transparent',
                    }}
                    title="Minimum budget"
                  />
                  <input
                    type="range"
                    min={100000}
                    max={1000000000}
                    step={100000}
                    value={localFilters.budgetTo || 1000000000}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val > (localFilters.budgetFrom || 100000)) {
                        setLocalFilters({ ...localFilters, budgetTo: val });
                      }
                    }}
                    className="absolute w-full h-2 bg-transparent appearance-none pointer-events-none z-10"
                    style={{
                      background: 'transparent',
                    }}
                    title="Maximum budget"
                  />
                  <div className="relative w-full h-2 bg-gray-200 rounded-full">
                    <div
                      className="absolute h-2 bg-green-500 rounded-full"
                      style={{
                        left: `${((localFilters.budgetFrom || 100000) - 100000) / (1000000000 - 100000) * 100}%`,
                        right: `${100 - ((localFilters.budgetTo || 1000000000) - 100000) / (1000000000 - 100000) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>1 L</span>
                  <span>50 Cr</span>
                  <span>100 Cr</span>
                </div>
              </div>
            </div>
          </div>

          {/* Others Section */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-3">Others</label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {/* {(['investment', 'mandate', 'special', 'featured', 'excludeSold'] as const).map((key) => ( */}
              {(['investment', 'mandate', 'special', 'featured'] as const).map((key) => (
                <label className="flex items-center" key={key}>
                  <input
                    type="checkbox"
                    checked={localFilters.others[key]}
                    onChange={() => handleCheckboxChange(key)}
                    className="h-4 w-4 rounded text-green-600 border-gray-300 focus:ring-green-500"
                  />
                  <span className="ml-2 text-gray-700">
                    {key === 'investment' && 'Investment Properties'}
                    {key === 'mandate' && 'Mandate Properties'}
                    {key === 'special' && 'Special Offers'}
                    {key === 'featured' && 'Featured Properties'}
                    {/* {key === 'excludeSold' && 'Exclude Sold Out'} */}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-4 rounded-b-2xl">
          <button
            onClick={handleClear}
            className="bg-white text-gray-700 border border-gray-300 font-bold py-2 px-6 rounded-full hover:bg-gray-100 transition"
          >
            Clear All
          </button>
          <button
            onClick={handleApply}
            className="bg-green-600 text-white font-bold py-2 px-6 rounded-full hover:bg-green-700 transition"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}
