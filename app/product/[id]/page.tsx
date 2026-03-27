'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, Minus, Plus, Truck, RotateCcw, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsApi, formatCurrency, discountPercent } from '@/lib/api';
import { useCartStore, useAuthStore } from '@/lib/stores';
import { ProductCard } from '@/components/product/ProductCard';
import type { ProductDetail, SearchResult } from '@/types';

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCartStore();
  const isAuth = useAuthStore((s) => s.isAuthenticated);

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [similar, setSimilar] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!id) return;
    productsApi.getById(id).then((p) => {
      setProduct(p);
      const colors = [...new Set(p.variants.filter(v => v.color).map(v => v.color!))];
      if (colors.length) setSelectedColor(colors[0]);
    }).catch(() => {}).finally(() => setLoading(false));
    productsApi.similar(id).then(setSimilar).catch(() => {});
  }, [id]);

  if (loading || !product) {
    return (
      <div className="container-page py-20">
        <div className="grid md:grid-cols-2 gap-12 animate-pulse">
          <div className="aspect-[3/4] bg-zinc-100" />
          <div className="space-y-4 py-8">
            <div className="h-6 bg-zinc-100 rounded w-1/3" />
            <div className="h-8 bg-zinc-100 rounded w-2/3" />
            <div className="h-6 bg-zinc-100 rounded w-1/4" />
          </div>
        </div>
      </div>
    );
  }

  const uniqueColors = [...new Set(product.variants.filter(v => v.color).map(v => v.color!))];
  const colorHex: Record<string, string> = {};
  product.variants.forEach(v => { if (v.color && v.color_hex) colorHex[v.color] = v.color_hex; });

  const allSizes = [...new Set(product.variants.filter(v => v.size).map(v => v.size!))];
  const availableSizes = [...new Set(
    product.variants.filter(v => (!selectedColor || v.color === selectedColor) && v.stock_qty > 0).map(v => v.size!).filter(Boolean)
  )];

  const selectedVariant = product.variants.find(v => v.color === selectedColor && v.size === selectedSize);
  const discount = product.compare_price ? discountPercent(product.price, product.compare_price) : 0;

  const handleAdd = async () => {
    if (!selectedVariant) { toast.error('Please select a size'); return; }
    if (!isAuth) { window.location.href = '/auth/login'; return; }
    setAdding(true);
    try {
      await addItem(selectedVariant.id, qty);
      toast.success(`Added to bag — ${product.name}`);
    } catch (e: any) {
      toast.error(e?.message || 'Failed to add');
    }
    setAdding(false);
  };

  const images = product.images.length > 0 ? product.images : [{ id: '0', url: product.primary_image_url || '', alt_text: product.name, sort_order: 0, is_primary: true }];

  return (
    <div className="container-page py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
        <Link href="/products" className="flex items-center gap-1 hover:text-black transition-colors">
          <ChevronLeft size={16} /> Back to Products
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
        {/* ── Images ────────────────────────────────────── */}
        <div className="space-y-3">
          <div className="aspect-[3/4] bg-zinc-100 overflow-hidden relative">
            {images[activeImg]?.url ? (
              <Image src={images[activeImg].url} alt={product.name} fill className="object-cover" priority />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-7xl">👕</div>
            )}
            {discount > 0 && <span className="badge-sale absolute top-4 left-4 text-sm">-{discount}%</span>}
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImg(i)}
                  className={`aspect-square bg-zinc-100 overflow-hidden border-2 transition-colors ${
                    i === activeImg ? 'border-black' : 'border-transparent hover:border-zinc-300'
                  }`}
                >
                  {img.url && <Image src={img.url} alt="" width={100} height={100} className="object-cover w-full h-full" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Details ───────────────────────────────────── */}
        <div className="py-2">
          <p className="text-xs font-semibold uppercase tracking-[3px] text-zinc-400">{product.brand}</p>
          <h1 className="font-display text-3xl font-bold mt-2">{product.name}</h1>

          {/* Rating */}
          {product.avg_rating != null && product.avg_rating > 0 && (
            <p className="text-sm text-zinc-500 mt-2">
              ★ {Number(product.avg_rating).toFixed(1)} · {product.review_count} reviews
            </p>
          )}

          {/* Price */}
          <div className="flex items-center gap-3 mt-4">
            <span className="text-2xl font-bold">{formatCurrency(product.price)}</span>
            {product.compare_price && product.compare_price > product.price && (
              <span className="text-lg text-zinc-400 line-through">{formatCurrency(product.compare_price)}</span>
            )}
          </div>

          {/* Color */}
          {uniqueColors.length > 0 && (
            <div className="mt-8">
              <p className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">
                Color — {selectedColor}
              </p>
              <div className="flex gap-2">
                {uniqueColors.map((c) => (
                  <button
                    key={c}
                    onClick={() => { setSelectedColor(c); setSelectedSize(null); }}
                    className={`w-9 h-9 rounded-full border-2 transition-all ${
                      selectedColor === c ? 'border-black scale-110' : 'border-zinc-200 hover:border-zinc-400'
                    }`}
                    style={{ backgroundColor: colorHex[c] || '#ccc' }}
                    title={c}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                Size {selectedSize && `— ${selectedSize}`}
              </p>
              <button className="text-xs text-zinc-500 underline">Size Guide</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {allSizes.map((size) => {
                const avail = availableSizes.includes(size);
                const sel = selectedSize === size;
                return (
                  <button
                    key={size}
                    onClick={() => avail && setSelectedSize(size)}
                    disabled={!avail}
                    className={`min-w-[52px] h-11 px-4 text-sm font-medium border transition-all ${
                      sel ? 'bg-black text-white border-black' :
                      avail ? 'border-zinc-200 hover:border-black' :
                      'border-zinc-100 text-zinc-300 cursor-not-allowed line-through'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
            {selectedVariant && selectedVariant.stock_qty <= 5 && selectedVariant.stock_qty > 0 && (
              <p className="text-xs text-amber-600 font-medium mt-2">Only {selectedVariant.stock_qty} left</p>
            )}
          </div>

          {/* Quantity + Add */}
          <div className="flex items-center gap-4 mt-8">
            <div className="flex items-center border border-zinc-200">
              <button onClick={() => qty > 1 && setQty(qty - 1)} className="p-3 hover:bg-zinc-50"><Minus size={16} /></button>
              <span className="w-12 text-center font-medium">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="p-3 hover:bg-zinc-50"><Plus size={16} /></button>
            </div>
            <button
              onClick={handleAdd}
              disabled={adding || product.total_stock === 0 || !selectedSize}
              className="btn-primary flex-1 disabled:bg-zinc-300 disabled:text-zinc-500"
            >
              {product.total_stock === 0 ? 'Sold Out' : adding ? 'Adding...' : `Add to Bag — ${formatCurrency(product.price * qty)}`}
            </button>
          </div>

          {/* Perks */}
          <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t">
            <div className="text-center">
              <Truck size={20} className="mx-auto text-zinc-400" />
              <p className="text-xs text-zinc-500 mt-1.5">Free Shipping<br />Over $75</p>
            </div>
            <div className="text-center">
              <RotateCcw size={20} className="mx-auto text-zinc-400" />
              <p className="text-xs text-zinc-500 mt-1.5">30-Day<br />Returns</p>
            </div>
            <div className="text-center">
              <Shield size={20} className="mx-auto text-zinc-400" />
              <p className="text-xs text-zinc-500 mt-1.5">Secure<br />Checkout</p>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div className="mt-8 pt-8 border-t">
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">Description</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">{product.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Similar Products ──────────────────────────── */}
      {similar.length > 0 && (
        <section className="mt-20 pt-12 border-t">
          <h2 className="font-display text-2xl font-bold mb-8">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
            {similar.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
