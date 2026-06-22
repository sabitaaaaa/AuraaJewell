import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { productApi } from '../lib/api';
import { mockCategories, MockProduct } from '../data/mockCatalog';

export default function Shop() {
  const [params] = useSearchParams();
  const [products, setProducts] = useState<MockProduct[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string; slug?: string; description?: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: params.get('search') || '',
    categoryId: params.get('categoryId') || '',
    metalType: '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const activeCategory = useMemo<{ id: string; name: string; slug?: string; description?: string; image?: string } | null>(() => {
    const categorySlug = params.get('category');
    if (filters.categoryId) return categories.find((category) => category.id === filters.categoryId) || null;
    if (categorySlug) return categories.find((category) => category.slug === categorySlug) || null;
    return null;
  }, [categories, filters.categoryId, params]);

  useEffect(() => {
    productApi.categories().then((r) => setCategories(r.data.data || mockCategories));
  }, []);

  useEffect(() => {
    setLoading(true);
    const categorySlug = params.get('category');
    const resolvedCategoryId = filters.categoryId || categories.find((category) => category.slug === categorySlug)?.id || '';
    const query: Record<string, string | number> = {
      page: 1,
      limit: 24,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    };
    if (filters.search) query.search = filters.search;
    if (resolvedCategoryId) query.categoryId = resolvedCategoryId;
    if (filters.metalType) query.metalType = filters.metalType;
    if (filters.minPrice) query.minPrice = filters.minPrice;
    if (filters.maxPrice) query.maxPrice = filters.maxPrice;

    productApi
      .list(query)
      .then((r) => setProducts(r.data.data.items || []))
      .finally(() => setLoading(false));
  }, [filters, categories, params]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-10">
      <div className="card-luxury overflow-hidden">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr] min-h-[320px]">
          <div className="p-8 md:p-12 flex flex-col justify-center">
            <p className="text-gold-500 uppercase tracking-[0.32em] text-xs mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Curated collection
            </p>
            <h1 className="font-display text-4xl md:text-5xl leading-tight">Discover handcrafted jewelry with premium product imagery.</h1>
            <p className="mt-4 text-gray-600 dark:text-gray-300 max-w-2xl leading-relaxed">
              Search by gemstone, metal, price, or occasion. The page is wired to the live backend contract but falls back to the local catalog so it works as a single polished website.
            </p>
            <div className="flex flex-wrap gap-3 mt-7">
              {mockCategories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setFilters({ ...filters, categoryId: category.id })}
                  className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.22em] border transition-colors ${
                    filters.categoryId === category.id ? 'bg-gold-500 text-luxury-black border-gold-500' : 'border-gold-200/60 dark:border-gold-800/60 hover:border-gold-400'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          <div className="relative min-h-[260px] lg:min-h-full">
            <img src={activeCategory?.image || 'https://images.unsplash.com/photo-1617032215429-36a7e38b0ab6?auto=format&fit=crop&w=1400&q=80'} alt={activeCategory?.name || 'Luxury jewelry display'} className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-black/10 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <p className="text-xs uppercase tracking-[0.28em] text-gold-300">{activeCategory?.description || 'Luxury jewelry search'}</p>
              <h2 className="font-display text-3xl mt-2">{activeCategory?.name || 'All categories'}</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-64 shrink-0 space-y-6">
          <div className="card-luxury p-6">
            <h3 className="font-display text-lg mb-4 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-500">Search</label>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    className="input-luxury pl-10"
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    placeholder="Search..."
                  />
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-500">Category</label>
                <select
                  className="input-luxury mt-1"
                  value={filters.categoryId}
                  onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
                >
                  <option value="">All</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-500">Metal</label>
                <select
                  className="input-luxury mt-1"
                  value={filters.metalType}
                  onChange={(e) => setFilters({ ...filters, metalType: e.target.value })}
                >
                  <option value="">All</option>
                  <option value="White Gold">White Gold</option>
                  <option value="Rose Gold">Rose Gold</option>
                  <option value="Platinum">Platinum</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  className="input-luxury"
                  placeholder="Min $"
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                />
                <input
                  type="number"
                  className="input-luxury"
                  placeholder="Max $"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                />
              </div>
            </div>
          </div>
        </aside>

        <div className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-sm text-gray-500">{products.length} products</p>
              {activeCategory && <p className="text-xs uppercase tracking-[0.24em] text-gold-500 mt-1">Filtered by {activeCategory.name}</p>}
            </div>
            <select
              className="input-luxury w-auto"
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-');
                setFilters({ ...filters, sortBy, sortOrder });
              }}
            >
              <option value="createdAt-desc">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="averageRating-desc">Top Rated</option>
            </select>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-square rounded-3xl bg-gray-200 dark:bg-luxury-charcoal animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
