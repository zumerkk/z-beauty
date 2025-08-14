import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

interface UseLazyImageOptions {
  src: string;
  placeholder?: string;
  threshold?: number;
  rootMargin?: string;
  onLoad?: () => void;
  onError?: () => void;
}

interface UseLazyImageReturn {
  src: string;
  isLoading: boolean;
  isLoaded: boolean;
  hasError: boolean;
  ref: React.RefObject<HTMLImageElement>;
}

export const useLazyImage = ({
  src,
  placeholder = '',
  threshold = 0.1,
  rootMargin = '50px',
  onLoad,
  onError
}: UseLazyImageOptions): UseLazyImageReturn => {
  const [isLoading, setIsLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [imageSrc, setImageSrc] = useState(placeholder);
  const imgRef = useRef<HTMLImageElement>(null);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    setIsLoaded(true);
    setHasError(false);
    onLoad?.();
  }, [onLoad]);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setIsLoaded(false);
    setHasError(true);
    onError?.();
  }, [onError]);

  useEffect(() => {
    const imgElement = imgRef.current;
    if (!imgElement) return;

    // Check if IntersectionObserver is supported
    if (!('IntersectionObserver' in window)) {
      // Fallback: load image immediately
      setImageSrc(src);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setImageSrc(src);
            observer.unobserve(imgElement);
          }
        });
      },
      {
        threshold,
        rootMargin
      }
    );

    observer.observe(imgElement);

    return () => {
      observer.unobserve(imgElement);
    };
  }, [src, threshold, rootMargin]);

  useEffect(() => {
    const imgElement = imgRef.current;
    if (!imgElement) return;

    imgElement.addEventListener('load', handleLoad);
    imgElement.addEventListener('error', handleError);

    return () => {
      imgElement.removeEventListener('load', handleLoad);
      imgElement.removeEventListener('error', handleError);
    };
  }, [handleLoad, handleError]);

  return {
    src: imageSrc,
    isLoading,
    isLoaded,
    hasError,
    ref: imgRef
  };
};

// Progressive image loading hook
export const useProgressiveImage = (lowQualitySrc: string, highQualitySrc: string) => {
  const [src, setSrc] = useState(lowQualitySrc);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const img = new Image();
    img.src = highQualitySrc;
    
    img.onload = () => {
      setSrc(highQualitySrc);
      setIsLoading(false);
    };
    
    img.onerror = () => {
      setIsLoading(false);
    };
  }, [highQualitySrc]);

  return { src, isLoading };
};

// Image preloader hook
export const useImagePreloader = (imageUrls: string[]) => {
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (imageUrls.length === 0) {
      setIsLoading(false);
      return;
    }

    let loadedCount = 0;
    const totalImages = imageUrls.length;

    const loadImage = (url: string) => {
      return new Promise<void>((resolve) => {
        const img = new Image();
        
        const handleLoad = () => {
          loadedCount++;
          setLoadedImages(prev => new Set([...prev, url]));
          setProgress((loadedCount / totalImages) * 100);
          
          if (loadedCount === totalImages) {
            setIsLoading(false);
          }
          
          resolve();
        };
        
        img.onload = handleLoad;
        img.onerror = handleLoad; // Still count as "loaded" to continue
        img.src = url;
      });
    };

    // Load all images
    Promise.all(imageUrls.map(loadImage));
  }, [imageUrls]);

  return {
    loadedImages,
    isLoading,
    progress,
    isImageLoaded: (url: string) => loadedImages.has(url)
  };
};

// Optimized image component hook
export const useOptimizedImage = (src: string, options: {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'jpeg' | 'png';
} = {}) => {
  const { width, height, quality = 80, format = 'webp' } = options;
  
  const optimizedSrc = useMemo(() => {
    if (!src) return '';
    
    // If it's a Cloudinary URL, add optimization parameters
    if (src.includes('cloudinary.com')) {
      const baseUrl = src.split('/upload/')[0] + '/upload/';
      const imagePath = src.split('/upload/')[1];
      
      let transformations = [];
      
      if (width) transformations.push(`w_${width}`);
      if (height) transformations.push(`h_${height}`);
      transformations.push(`q_${quality}`);
      transformations.push(`f_${format}`);
      transformations.push('c_fill');
      
      return `${baseUrl}${transformations.join(',')}/${imagePath}`;
    }
    
    // For other URLs, return as-is
    return src;
  }, [src, width, height, quality, format]);
  
  return optimizedSrc;
};

export default useLazyImage;