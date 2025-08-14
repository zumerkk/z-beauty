import React from 'react';
import { useLazyImage, useOptimizedImage } from '../../hooks/useLazyImage';
import { cn } from '../../lib/utils';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  placeholder?: string;
  fallback?: string;
  threshold?: number;
  rootMargin?: string;
  showLoader?: boolean;
  loaderClassName?: string;
  errorClassName?: string;
  optimization?: {
    width?: number;
    height?: number;
    quality?: number;
    format?: 'webp' | 'jpeg' | 'png';
  };
  onLoad?: () => void;
  onError?: () => void;
}

const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  placeholder = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzlDQTNBRiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkxvYWRpbmcuLi48L3RleHQ+PC9zdmc+',
  fallback,
  threshold = 0.1,
  rootMargin = '50px',
  showLoader = true,
  loaderClassName,
  errorClassName,
  optimization,
  onLoad,
  onError,
  className,
  ...props
}) => {
  // Optimize image if options provided
  const optimizedSrc = useOptimizedImage(src, optimization || {});
  
  const {
    src: imageSrc,
    isLoading,
    isLoaded,
    hasError,
    ref
  } = useLazyImage({
    src: optimizedSrc,
    placeholder,
    threshold,
    rootMargin,
    onLoad,
    onError
  });

  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (fallback) {
      e.currentTarget.src = fallback;
    }
  };

  return (
    <div className="relative overflow-hidden" data-testid="lazy-image-container">
      <img
        ref={ref}
        src={hasError && fallback ? fallback : imageSrc}
        alt={alt}
        onError={handleError}
        className={cn(
          'transition-opacity duration-300',
          isLoaded ? 'opacity-100' : 'opacity-0',
          hasError && errorClassName,
          className
        )}
        {...props}
      />
      
      {/* Loading overlay */}
      {showLoader && isLoading && (
        <div className={cn(
          'absolute inset-0 flex items-center justify-center bg-gray-100 animate-pulse',
          loaderClassName
        )}>
          <div className="flex flex-col items-center space-y-2">
            <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading...</span>
          </div>
        </div>
      )}
      
      {/* Error state */}
      {hasError && !fallback && (
        <div className={cn(
          'absolute inset-0 flex items-center justify-center bg-gray-100',
          errorClassName
        )}>
          <div className="flex flex-col items-center space-y-2 text-gray-500">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <span className="text-sm">Failed to load</span>
          </div>
        </div>
      )}
    </div>
  );
};

// Progressive Image Component
interface ProgressiveImageProps extends Omit<LazyImageProps, 'placeholder'> {
  lowQualitySrc: string;
  highQualitySrc: string;
}

export const ProgressiveImage: React.FC<ProgressiveImageProps> = ({
  lowQualitySrc,
  highQualitySrc,
  alt,
  className,
  ...props
}) => {
  const [currentSrc, setCurrentSrc] = React.useState(lowQualitySrc);
  const [isHighQualityLoaded, setIsHighQualityLoaded] = React.useState(false);

  React.useEffect(() => {
    const img = new Image();
    img.src = highQualitySrc;
    
    img.onload = () => {
      setCurrentSrc(highQualitySrc);
      setIsHighQualityLoaded(true);
    };
  }, [highQualitySrc]);

  return (
    <LazyImage
      src={currentSrc}
      alt={alt}
      className={cn(
        'transition-all duration-500',
        !isHighQualityLoaded && 'filter blur-sm scale-105',
        className
      )}
      {...props}
    />
  );
};

// Avatar Image with fallback
interface AvatarImageProps extends Omit<LazyImageProps, 'fallback'> {
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const AvatarImage: React.FC<AvatarImageProps> = ({
  src,
  alt,
  name,
  size = 'md',
  className,
  ...props
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const generateInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const fallbackContent = name ? (
    <div className={cn(
      'flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold rounded-full',
      sizeClasses[size]
    )}>
      {generateInitials(name)}
    </div>
  ) : (
    <div className={cn(
      'flex items-center justify-center bg-gray-200 text-gray-500 rounded-full',
      sizeClasses[size]
    )}>
      <svg className="w-1/2 h-1/2" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
      </svg>
    </div>
  );

  if (!src) {
    return fallbackContent;
  }

  return (
    <div className="relative" data-testid="avatar-container">
      <LazyImage
        src={src}
        alt={alt}
        className={cn(
          'rounded-full object-cover',
          sizeClasses[size],
          className
        )}
        errorClassName="opacity-0"
        {...props}
      />
      <div className={cn(
        'absolute inset-0 opacity-0 transition-opacity duration-200',
        'peer-[img[data-error="true"]]:opacity-100'
      )}>
        {fallbackContent}
      </div>
    </div>
  );
};

export default LazyImage;