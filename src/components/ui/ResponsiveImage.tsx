import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

export interface ResponsiveImageProps {
  src?: string;
  alt: string;
  aspectClassName?: string;
  className?: string;
  priority?: boolean;
  fallbackTitle?: string;
}

export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  src,
  alt,
  aspectClassName = 'aspect-[4/3]',
  className = '',
  priority = false,
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-slate-100 text-slate-500 p-4 text-center ${aspectClassName} ${className}`}
      >
        <ImageOff className="h-6 w-6 mb-2 text-slate-400" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-600 line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-100 ${aspectClassName} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
};
