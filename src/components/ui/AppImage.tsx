import React, { useState, useCallback, memo } from 'react';

interface AppImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  fill?: boolean;
  onClick?: () => void;
  fallbackSrc?: string;
  loading?: 'lazy' | 'eager';
  [key: string]: any;
}

const AppImage = memo(function AppImage({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
  fill = false,
  onClick,
  fallbackSrc = '/assets/images/no_image.png',
  loading = 'lazy',
  // Next-only props, accepted and ignored so existing callers keep working
  quality: _quality,
  placeholder: _placeholder,
  blurDataURL: _blurDataURL,
  sizes: _sizes,
  unoptimized: _unoptimized,
  ...props
}: AppImageProps) {
  const [imageSrc, setImageSrc] = useState(src);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleError = useCallback(() => {
    if (!hasError && imageSrc !== fallbackSrc) {
      setImageSrc(fallbackSrc);
      setHasError(true);
    }
    setIsLoading(false);
  }, [hasError, imageSrc, fallbackSrc]);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    setHasError(false);
  }, []);

  const classes = [className];
  if (isLoading) classes.push('bg-gray-200');
  if (onClick) classes.push('cursor-pointer hover:opacity-90 transition-opacity duration-200');
  if (fill) classes.push('w-full h-full object-cover');

  return (
    <img
      src={imageSrc}
      alt={alt}
      width={fill ? undefined : width || 400}
      height={fill ? undefined : height || 300}
      className={classes.filter(Boolean).join(' ')}
      loading={priority ? 'eager' : loading}
      onError={handleError}
      onLoad={handleLoad}
      onClick={onClick}
      {...props}
    />
  );
});

AppImage.displayName = 'AppImage';
export default AppImage;
