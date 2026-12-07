import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div aria-hidden="true" className={`animate-pulse rounded bg-slate-200/80 ${className}`} />
);

export const CardSkeleton: React.FC = () => (
  <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3" aria-hidden="true">
    <Skeleton className="aspect-[4/3] w-full rounded-md" />
    <Skeleton className="h-3 w-24" />
    <Skeleton className="h-5 w-3/4" />
    <Skeleton className="h-4 w-full" />
  </div>
);
