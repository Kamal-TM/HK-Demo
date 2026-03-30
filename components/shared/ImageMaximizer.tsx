'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight, Maximize2, Heart, Car } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ImageMaximizer({ 
  images, 
  alt, 
  onCarClick, 
  onHeartClick, 
  isFavorite, 
  isCarDisabled 
}: { 
  images: string[]; 
  alt: string;
  onCarClick?: () => void;
  onHeartClick?: () => void;
  isFavorite?: boolean;
  isCarDisabled?: boolean;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMaximized, setIsMaximized] = useState(false);

  const goToPrevious = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  const goToNext = () => setCurrentIndex((prev) => (prev + 1) % images.length);

  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(goToNext, 3000);
    return () => clearInterval(interval);
  }, [currentIndex, images.length]);

  return (
    <>
      <div className="relative h-96 md:h-[500px] w-full rounded-xl overflow-hidden group">
        <Image
          src={images[currentIndex]}
          alt={`${alt} - Image ${currentIndex + 1}`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 80vw"
          priority
        />
        <div className="absolute top-4 right-4 flex gap-2">
          {onCarClick && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                if (!isCarDisabled) onCarClick();
              }}
              whileHover={!isCarDisabled ? { scale: 1.1 } : {}}
              whileTap={!isCarDisabled ? { scale: 0.95 } : {}}
              disabled={isCarDisabled}
              className={`bg-white/80 backdrop-blur-sm p-2.5 rounded-full shadow-md transition ${
                isCarDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white'
              }`}
              aria-label="Schedule a visit"
            >
              <Car size={20} className="text-purple-600" />
            </motion.button>
          )}
          {onHeartClick && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                onHeartClick();
              }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white/80 backdrop-blur-sm p-2.5 rounded-full shadow-md hover:bg-white transition"
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart 
                size={20} 
                className={isFavorite ? 'text-red-500' : 'text-gray-700'}
                fill={isFavorite ? 'currentColor' : 'none'}
              />
            </motion.button>
          )}
          <button
            onClick={() => setIsMaximized(true)}
            className="bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Maximize image"
          >
            <Maximize2 size={20} />
          </button>
        </div>
        {images.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
              aria-label="Previous image"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
              aria-label="Next image"
            >
              <ChevronRight size={24} />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentIndex ? 'bg-white w-8' : 'bg-white/50 w-2'
                  }`}
                  aria-label={`Go to image ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {isMaximized && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center" onClick={() => setIsMaximized(false)}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMaximized(false);
            }}
            className="absolute top-4 right-4 bg-white/10 text-white p-2 rounded-full hover:bg-white/20 transition z-10"
            aria-label="Close"
          >
            <X size={24} />
          </button>
          <div className="relative w-full h-full flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
            <Image
              src={images[currentIndex]}
              alt={`${alt} - Image ${currentIndex + 1}`}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToPrevious();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 text-white p-3 rounded-full hover:bg-white/20 transition z-10"
                aria-label="Previous image"
              >
                <ChevronLeft size={32} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  goToNext();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 text-white p-3 rounded-full hover:bg-white/20 transition z-10"
                aria-label="Next image"
              >
                <ChevronRight size={32} />
              </button>
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/50 px-4 py-2 rounded-full text-white text-sm z-10">
                {currentIndex + 1} / {images.length}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
