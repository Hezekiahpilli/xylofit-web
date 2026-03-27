'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatCurrency, discountPercent } from '@/lib/api';
import type { ProductListItem, SearchResult } from '@/types';

type Product = ProductListItem | SearchResult;

export function ProductCard({ product }: { product: Product }) {
  const discount = product.compare_price ? discountPercent(product.price, product.compare_price) : 0;

  return (
    <Link href={`/product/${product.id}`} className="group block">
      {/* Image */}
      <div className="relative aspect-[3/4] bg-zinc-100 overflow-hidden mb-3">
        {product.primary_image_url ? (
          <Image
            src={product.primary_image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">👕</div>
        )}

        {/* Sale badge */}
        {discount > 0 && (
          <span className="badge-sale absolute top-3 left-3">-{discount}%</span>
        )}

        {/* Sold out */}
        {product.total_stock === 0 && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="text-xs font-bold uppercase tracking-[3px] text-zinc-500">Sold Out</span>
          </div>
        )}

        {/* Quick view hover hint */}
        <div className="absolute inset-x-0 bottom-0 bg-black/80 text-white text-center py-2.5 text-xs font-semibold uppercase tracking-widest translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          View Product
        </div>
      </div>

      {/* Info */}
      <div>
        <p className="text-sm font-medium text-zinc-900 leading-snug line-clamp-2 group-hover:underline">
          {product.name}
        </p>
        {'category_name' in product && product.category_name && (
          <p className="text-xs text-zinc-500 mt-0.5">{product.category_name}</p>
        )}
        {product.category && 'name' in product.category && (
          <p className="text-xs text-zinc-500 mt-0.5">{(product.category as any).name}</p>
        )}
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-sm font-bold">{formatCurrency(product.price)}</span>
          {product.compare_price && product.compare_price > product.price && (
            <span className="text-sm text-zinc-400 line-through">{formatCurrency(product.compare_price)}</span>
          )}
        </div>
        {product.avg_rating != null && product.avg_rating > 0 && (
          <p className="text-xs text-zinc-500 mt-1">
            ★ {Number(product.avg_rating).toFixed(1)} ({product.review_count})
          </p>
        )}
      </div>
    </Link>
  );
}
