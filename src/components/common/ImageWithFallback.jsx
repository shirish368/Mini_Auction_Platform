import { useState, useEffect } from 'react';
import fallbackProduct from '../../assets/fallback-product.svg';
import { cn } from '../../utils/cn';

export function ImageWithFallback({
  src,
  alt,
  className,
  fallback = fallbackProduct,
  ...props
}) {
  const [imgSrc, setImgSrc] = useState(src || fallback);

  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    <img
      src={imgSrc}
      alt={alt || 'Auction item image'}
      onError={() => {
        if (imgSrc !== fallback) setImgSrc(fallback);
      }}
      className={cn('object-cover bg-bg', className)}
      {...props}
    />
  );
}
