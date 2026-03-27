'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import { productsApi, formatCurrency } from '@/lib/api';
import { ProductCard } from '@/components/product/ProductCard';
import type { SearchResponse, Category } from '@/types';

const SORT_OPTIONS = [
  { label: 'Relevance', value: '_relevance' },
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Top Rated', value: 'rating' },
  { label: 'Most Popular', value: 'popularity' },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [results, setResults] = useState<SearchResponse | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Read params
  const q = searchParams.get('q') || '';
  const category = searchParams.get('category_slug') || '';
  const sortBy = searchParams.get('sort_by') || '_relevance';
  const onSale = searchParams.get('on_sale') === 'true';
  const page = parseInt(searchParams.get('page') || '1');

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== 'page') params.set('page', '1');
    router.push(`/products?${params.toString()}`);
  };

  useEffect(() => {
    productsApi.categories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, any> = { page, per_page: 20, sort_by: sortBy };
    if (q) params.q = q;
    if (category) params.category_slug = category;
    if (onSale) params.on_sale = true;

    productsApi.search(params)
      .then(setResults)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [q, category, sortBy, onSale, page]);

  return (
    <div className="container-page py-8">
      {/* Breadcrumb */}
      <div className="text-sm text-zinc-500 mb-6">
        <span className="hover:text-black cursor-pointer" onClick={() => router.push('/')}>Home</span>
        <span className="mx-2">/</span>
        <span className="text-black font-medium">
          {q ? `Search: "${q}"` : category ? categories.find(c => c.slug === category)?.name || 'Products' : 'All Products'}
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">
            {q ? `Results for "${q}"` : category ? categories.find(c => c.slug === category)?.name || 'Products' : 'All Products'}
          </h1>
          {results && (
            <p className="text-sm text-zinc-500 mt-1">
              {results.total} product{results.total !== 1 ? 's' : ''} · {results.took_ms}ms
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 border border-zinc-200 px-4 py-2 text-sm font-medium hover:border-black transition-colors lg:hidden"
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
          <select
            value={sortBy}
            onChange={(e) => updateParam('sort_by', e.target.value)}
            className="border border-zinc-200 px-3 py-2 text-sm bg-white focus:border-black outline-none"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar filters */}
        <aside className={`w-56 flex-shrink-0 space-y-6 ${filtersOpen ? 'block' : 'hidden'} lg:block`}>
          {/* Categories */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">Category</h3>
            <ul className="space-y-1.5">
              <li>
                <button
                  onClick={() => updateParam('category_slug', '')}
                  className={`text-sm ${!category ? 'font-bold text-black' : 'text-zinc-600 hover:text-black'} transition-colors`}
                >
                  All Products
                </button>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => updateParam('category_slug', cat.slug)}
                    className={`text-sm ${category === cat.slug ? 'font-bold text-black' : 'text-zinc-600 hover:text-black'} transition-colors`}
                  >
                    {cat.name}
                    {results?.aggregations.categories.find(c => c.key === cat.slug) && (
                      <span className="text-zinc-400 ml-1">
                        ({results.aggregations.categories.find(c => c.key === cat.slug)?.doc_count})
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Sizes */}
          {results?.aggregations.sizes && results.aggregations.sizes.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">Size</h3>
              <div className="flex flex-wrap gap-2">
                {SIZES.map((size) => {
                  const agg = results.aggregations.sizes.find(s => s.key === size);
                  return (
                    <button
                      key={size}
                      onClick={() => updateParam('sizes', size)}
                      className="border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:border-black transition-colors disabled:opacity-30"
                      disabled={!agg}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sale filter */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={onSale}
                onChange={() => updateParam('on_sale', onSale ? '' : 'true')}
                className="w-4 h-4 accent-black"
              />
              <span className="text-sm font-medium text-red-600">On Sale Only</span>
            </label>
          </div>

          {/* Active filters */}
          {(category || q || onSale) && (
            <button
              onClick={() => router.push('/products')}
              className="flex items-center gap-1 text-xs text-zinc-500 hover:text-black transition-colors"
            >
              <X size={14} /> Clear all filters
            </button>
          )}
        </aside>

        {/* Product grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-8">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-zinc-100 mb-3" />
                  <div className="h-4 bg-zinc-100 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-zinc-100 rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : results && results.results.length > 0 ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-8">
                {results.results.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {/* Pagination */}
              {results.total_pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  {Array.from({ length: Math.min(results.total_pages, 5) }).map((_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => updateParam('page', String(pageNum))}
                        className={`w-10 h-10 text-sm font-medium border transition-colors ${
                          page === pageNum
                            ? 'bg-black text-white border-black'
                            : 'border-zinc-200 hover:border-black'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <p className="text-zinc-400 text-lg">No products found</p>
              <p className="text-zinc-400 text-sm mt-2">Try adjusting your filters or search terms</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
