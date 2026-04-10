'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useInactivityTimeout } from '@/hooks/useInactivityTimeout';
import ProductCard, { type Product } from '@/components/ProductCard';
import InfiniteScroll from '@/components/InfiniteScroll';
import PageSizeSelector from '@/components/PageSizeSelector';

const DEFAULT_PAGE_SIZE = 20;

export default function ProductsPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [total, setTotal] = useState(0);

  const handleInactivity = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      router.push('/login?reason=inactivity');
    }
  }, [router]);

  useInactivityTimeout(handleInactivity);

  const handleLogout = useCallback(async () => {
    await api.post('/auth/logout');
    router.push('/login');
  }, [router]);

  const loadMore = useCallback(async () => {
    if (loading || !hasNextPage) return;
    setLoading(true);
    try {
      const { data } = await api.get('/products', {
        params: { page, limit: pageSize },
      });
      setProducts((prev) => [...prev, ...data.items]);
      setTotal(data.total);
      setHasNextPage(data.hasNextPage);
      setPage((prev) => prev + 1);
    } catch (_) {
      // 401 handled globally by the axios interceptor
    } finally {
      setLoading(false);
    }
  }, [loading, hasNextPage, page, pageSize]);

  const handlePageSizeChange = useCallback((newSize: number) => {
    setPageSize(newSize);
    setProducts([]);
    setPage(1);
    setHasNextPage(true);
    setTotal(0);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-gray-900">Product Catalog</h1>
            {total > 0 && (
              <span className="text-sm text-gray-400 hidden sm:block">
                {products.length} / {total} products
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <PageSizeSelector value={pageSize} onChange={handlePageSizeChange} />
            <button
              onClick={handleLogout}
              className="text-sm text-gray-500 hover:text-gray-900 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* key remounts the component on page size change, resetting scroll state */}
        <InfiniteScroll
          key={pageSize}
          onLoadMore={loadMore}
          hasNextPage={hasNextPage}
          loading={loading}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </InfiniteScroll>

        {!loading && !hasNextPage && products.length > 0 && (
          <p className="text-center text-sm text-gray-400 mt-10 pb-4">
            All {products.length} products loaded
          </p>
        )}
      </main>
    </div>
  );
}
