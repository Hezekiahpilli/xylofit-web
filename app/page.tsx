import Link from 'next/link';
import Image from 'next/image';
import { productsApi } from '@/lib/api';
import { ProductCard } from '@/components/product/ProductCard';

export default async function HomePage() {
  const [productsData, categories, trending] = await Promise.all([
    productsApi.list({ per_page: 8, sort_by: 'created_at', sort_order: 'desc' }).catch(() => ({ items: [] })),
    productsApi.categories().catch(() => []),
    productsApi.trending(8).catch(() => []),
  ]);

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────── */}
      <section className="relative h-[85vh] min-h-[600px] bg-zinc-900 overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1920&q=80"
          alt="Xylofit Hero"
          fill
          priority
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="relative container-page h-full flex flex-col justify-end pb-20">
          <span className="text-white/70 text-xs font-semibold uppercase tracking-[4px] mb-3">
            New Collection
          </span>
          <h1 className="font-display text-5xl md:text-7xl font-bold text-white leading-[0.95] max-w-xl">
            Train<br />Different
          </h1>
          <p className="text-zinc-300 text-lg mt-4 max-w-md">
            Performance apparel engineered for those who push boundaries.
          </p>
          <div className="flex gap-4 mt-8">
            <Link href="/products" className="btn-primary bg-white text-black hover:bg-zinc-200">
              Shop All
            </Link>
            <Link href="/products?sort_by=newest" className="btn-secondary border-white text-white hover:bg-white hover:text-black">
              New Arrivals
            </Link>
          </div>
        </div>
      </section>

      {/* ── Categories ────────────────────────────────────── */}
      <section className="container-page py-16">
        <h2 className="font-display text-2xl font-bold mb-8">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category_slug=${cat.slug}`}
              className="group relative h-40 bg-zinc-100 overflow-hidden flex items-end p-4"
            >
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300" />
              <span className="relative text-white text-sm font-semibold uppercase tracking-wider">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Trending ──────────────────────────────────────── */}
      {trending.length > 0 && (
        <section className="container-page pb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-2xl font-bold">Trending Now</h2>
            <Link href="/products?sort_by=popularity" className="text-sm font-medium text-zinc-500 hover:text-black transition-colors">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
            {trending.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* ── Banner ────────────────────────────────────────── */}
      <section className="container-page pb-16">
        <div className="relative h-80 bg-zinc-900 overflow-hidden flex items-center">
          <Image
            src="https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1920&q=80"
            alt="Sale"
            fill
            className="object-cover opacity-50"
          />
          <div className="relative container-page">
            <span className="text-red-400 text-xs font-bold uppercase tracking-[3px]">Limited Time</span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mt-2">Up to 40% Off</h2>
            <Link href="/products?on_sale=true" className="btn-primary bg-white text-black hover:bg-zinc-200 mt-6 inline-block">
              Shop Sale
            </Link>
          </div>
        </div>
      </section>

      {/* ── New Arrivals ──────────────────────────────────── */}
      <section className="container-page pb-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-2xl font-bold">New Arrivals</h2>
          <Link href="/products?sort_by=newest" className="text-sm font-medium text-zinc-500 hover:text-black transition-colors">
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {productsData.items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
