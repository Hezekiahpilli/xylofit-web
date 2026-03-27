'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore, useAuthStore } from '@/lib/stores';
import { formatCurrency } from '@/lib/api';

export default function CartPage() {
  const { cart, isLoading, fetchCart, updateItem, removeItem } = useCartStore();
  const isAuth = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => { if (isAuth) fetchCart(); }, [isAuth, fetchCart]);

  if (!isAuth) {
    return (
      <div className="container-page py-20 text-center">
        <ShoppingBag size={64} className="mx-auto text-zinc-200 mb-6" />
        <h1 className="font-display text-2xl font-bold">Your bag is empty</h1>
        <p className="text-zinc-500 mt-2">Sign in to view your saved items</p>
        <Link href="/auth/login" className="btn-primary inline-block mt-6">Sign In</Link>
      </div>
    );
  }

  const items = cart?.items || [];

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-3xl font-bold mb-8">Shopping Bag</h1>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <ShoppingBag size={64} className="mx-auto text-zinc-200 mb-6" />
          <p className="text-zinc-500 text-lg">Your bag is empty</p>
          <Link href="/products" className="btn-primary inline-block mt-6">Continue Shopping</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Items */}
          <div className="lg:col-span-2 divide-y">
            {items.map((item) => (
              <div key={item.id} className="flex gap-6 py-6">
                <div className="w-28 h-36 bg-zinc-100 flex-shrink-0 overflow-hidden">
                  {item.image_url ? (
                    <Image src={item.image_url} alt={item.product_name} width={112} height={144} className="object-cover w-full h-full" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl">👕</div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <div>
                      <Link href={`/product/${item.variant_id}`} className="font-medium hover:underline">
                        {item.product_name}
                      </Link>
                      <p className="text-sm text-zinc-500 mt-0.5">
                        {[item.size, item.color].filter(Boolean).join(' / ')}
                      </p>
                      <p className="text-sm font-bold mt-2">{formatCurrency(item.price)}</p>
                    </div>
                    <button onClick={() => removeItem(item.id)} className="text-zinc-400 hover:text-red-500 transition-colors self-start">
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border border-zinc-200">
                      <button onClick={() => item.quantity <= 1 ? removeItem(item.id) : updateItem(item.id, item.quantity - 1)} className="p-2 hover:bg-zinc-50">
                        <Minus size={14} />
                      </button>
                      <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
                      <button onClick={() => updateItem(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock_qty} className="p-2 hover:bg-zinc-50 disabled:opacity-30">
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="font-bold">{formatCurrency(item.line_total)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="bg-zinc-50 p-8 h-fit sticky top-24">
            <h2 className="font-display text-lg font-bold mb-6">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-zinc-600">Subtotal</span><span>{formatCurrency(cart?.subtotal || 0)}</span></div>
              <div className="flex justify-between"><span className="text-zinc-600">Shipping</span><span>{(cart?.subtotal || 0) >= 75 ? <span className="text-green-600 font-medium">FREE</span> : formatCurrency(5.99)}</span></div>
              <div className="flex justify-between"><span className="text-zinc-600">Estimated Tax</span><span>{formatCurrency(cart?.estimated_tax || 0)}</span></div>
              <hr className="my-3" />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{formatCurrency(cart?.estimated_total || 0)}</span>
              </div>
            </div>
            {cart && cart.subtotal < 75 && (
              <p className="text-xs text-zinc-500 text-center mt-4">
                Add {formatCurrency(75 - cart.subtotal)} more for <strong>free shipping</strong>
              </p>
            )}
            <Link href="/checkout" className="btn-primary block text-center w-full mt-6">
              Proceed to Checkout
            </Link>
            <Link href="/products" className="btn-ghost block text-center w-full mt-3">
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
