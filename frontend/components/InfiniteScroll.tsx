'use client';

import { useEffect, useRef } from 'react';

type Props = {
  children: React.ReactNode;
  onLoadMore: () => void;
  hasNextPage: boolean;
  loading: boolean;
};

export default function InfiniteScroll({ children, onLoadMore, hasNextPage, loading }: Props) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  });

  // kick off the first page
  useEffect(() => {
    onLoadMoreRef.current();
  }, []);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onLoadMoreRef.current();
        }
      },
      { rootMargin: '200px' }, // pre-fetch before the user hits the bottom
    );

    observer.observe(el);
    return () => observer.unobserve(el);
  }, []);

  return (
    <>
      {children}

      {hasNextPage && <div ref={sentinelRef} className="h-1" aria-hidden />}

      {loading && (
        <div className="flex justify-center py-10" role="status" aria-label="Loading more products">
          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </>
  );
}
