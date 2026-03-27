'use client';

import Image from 'next/image';
import Link from 'next/link';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/lib/stores';
import { formatCurrency } from '@/lib/api';

export function CartDrawer() {
  const { cart, isOpen, closeDrawer, updateItem, removeItem } = useCartStore();

  if (!isOpen) return null;

  const items = cart?.items || [];

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/40 z-50" onClick={closeDrawer} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 flex flex-col shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-display text-lg font-bold">Your Bag ({cart?.item_count || 0})</h2>
          <button onClick={closeDrawer} className="p-1 hover:bg-zinc-100 rounded-full transition">
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <ShoppingBag size={48} className="text-zinc-200 mb-4" />
            <p className="text-zinc-500 font-medium">Your bag is empty</p>
            <Link href="/products" onClick={closeDrawer} className="btn-primary mt-6">
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-20 h-24 bg-zinc-100 flex-shrink-0 overflow-hidden">
                    {item.image_url ? (
                      <Image src={item.image_url} alt={item.product_name} width={80} height={96} className="object-cover w-full h-full" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">👕</div>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between py-0.5">
                    <div>
                      <p className="text-sm font-medium leading-tight line-clamp-1">{item.product_name}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {[item.size, item.color].filter(Boolean).join(' / ')}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center border border-zinc-200">
                        <button
                          onClick={() => item.quantity <= 1 ? removeItem(item.id) : updateItem(item.id, item.quantity - 1)}
                          className="p-1.5 hover:bg-zinc-50"
                        >
                          {item.quantity <= 1 ? <Trash2 size={13} className="text-red-500" /> : <Minus size={13} />}
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateItem(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock_qty}
                          className="p-1.5 hover:bg-zinc-50 disabled:opacity-30"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <span className="text-sm font-bold">{formatCurrency(item.line_total)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="border-t px-6 py-5 space-y-3">
              {cart && cart.subtotal < 75 && (
                <p className="text-xs text-center text-zinc-500">
                  Add {formatCurrency(75 - cart.subtotal)} more for <strong>free shipping</strong>
                </p>
              )}
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-zinc-600">Estimated Total</span>
                <span className="text-lg font-bold">{formatCurrency(cart?.estimated_total || 0)}</span>
              </div>
              <Link href="/checkout" onClick={closeDrawer} className="btn-primary block text-center w-full">
                Checkout
              </Link>
              <button onClick={closeDrawer} className="btn-ghost block text-center w-full py-2">
                Continue Shopping
              </button>
            </div>
          </>
        )}
      </div>

      <style jsx global>{`
        @keyframes slide-in-right {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in-right { animation: slide-in-right 0.3s ease-out; }
      `}</style>
    </>
  );
}
