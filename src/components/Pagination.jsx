import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  const [animating, setAnimating] = useState(false);

  const handleChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    setAnimating(true);
    setTimeout(() => setAnimating(false), 200);
    onPageChange(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (totalPages <= 1) return null;

  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
    if (totalPages <= 7) return i + 1;
    if (i === 0) return 1;
    if (i === 6) return totalPages;
    if (currentPage <= 4) return i + 1;
    if (currentPage >= totalPages - 3) return totalPages - 6 + i;
    return currentPage - 3 + i;
  });

  return (
    <div className={cn('flex items-center justify-center gap-2 pt-8', animating && 'opacity-50 transition-opacity')}>
      <button
        onClick={() => handleChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="inline-flex items-center gap-1 px-4 py-2 rounded-md bg-frost text-ink text-sm font-semibold hover:bg-indigo hover:text-indigo-foreground disabled:opacity-30 disabled:hover:bg-frost disabled:hover:text-ink transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Prev
      </button>

      <div className="flex items-center gap-1">
        {pages.map((page, idx) => {
          const prev = pages[idx - 1];
          const showDots = prev && page - prev > 1;
          return (
            <span key={`${page}-${idx}`} className="contents">
              {showDots && (
                <span className="px-2 py-2 text-muted text-sm">…</span>
              )}
              <button
                onClick={() => handleChange(page)}
                className={cn(
                  'w-10 h-10 rounded-md text-sm font-semibold transition-colors',
                  currentPage === page
                    ? 'bg-indigo text-indigo-foreground'
                    : 'bg-frost text-ink hover:bg-indigo/20',
                )}
              >
                {page}
              </button>
            </span>
          );
        })}
      </div>

      <button
        onClick={() => handleChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="inline-flex items-center gap-1 px-4 py-2 rounded-md bg-frost text-ink text-sm font-semibold hover:bg-indigo hover:text-indigo-foreground disabled:opacity-30 disabled:hover:bg-frost disabled:hover:text-ink transition-colors"
      >
        Next
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Pagination;
