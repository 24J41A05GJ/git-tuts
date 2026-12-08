import React from 'react';

export default function ProductSkeleton() {
  return (
    <div className="animate-pulse bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 flex flex-col justify-between h-full shadow-sm">
      {/* Aspect-square image container */}
      <div className="aspect-square bg-slate-100 dark:bg-slate-800/80 relative" />

      {/* Info Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Category */}
          <div className="h-3 w-1/4 bg-slate-200 dark:bg-slate-800 rounded-md" />

          {/* Name lines */}
          <div className="space-y-1.5 pt-1">
            <div className="h-4 w-5/6 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-800 rounded-md" />
          </div>

          {/* Ratings */}
          <div className="flex items-center gap-1 pt-1">
            <div className="h-3.5 w-3.5 bg-slate-200 dark:bg-slate-800 rounded-full" />
            <div className="h-3 w-1/5 bg-slate-200 dark:bg-slate-800 rounded-md" />
          </div>
        </div>

        {/* Price & Cart Action */}
        <div className="flex items-center justify-between pt-2">
          <div className="h-5 w-1/4 bg-slate-200 dark:bg-slate-800 rounded-md" />
          <div className="h-9 w-9 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
