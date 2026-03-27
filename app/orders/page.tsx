'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Package, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/lib/stores';
import { ordersApi, formatCurrency, formatDate } from '@/lib/api';
import type { Order } from '@/types';

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  pending: { bg: 'bg-amber-50', text: 'text-amber-700' },
  paid: { bg: 'bg-blue-50', text: 'text-blue-700' },
  processing: { bg: 'bg-purple-50', text: 'text-purple-700' },
  shipped: { bg: 'bg-cyan-50', text: 'text-cyan-700' },
  delivered: { bg: 'bg-green-50', text: 'text-green-700' },
  cancelled: { bg: 'bg-red-50', text: 'text-red-700' },
  refunded: { bg: 'bg-zinc-100', text: 'text-zinc-600' },
};

export default function OrdersPage() {
  const isAuth = useAuthStore((s) => s.isAuthenticated);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuth) { setLoading(false); return; }
    ordersApi.list(1).then((d) => setOrders(d.items)).catch(() => {}).finally(() => setLoading(false));
  }, [isAuth]);

  if (!isAuth) {
    return (
      <div className="container-page py-20 text-center">
        <Package size={64} className="mx-auto text-zinc-200 mb-6" />
        <h1 className="font-display text-2xl font-bold">Track your orders</h1>
        <p className="text-zinc-500 mt-2">Sign in to view your order history</p>
        <Link href="/auth/login" className="btn-primary inline-block mt-6">Sign In</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container-page py-20 flex justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-zinc-300 border-t-black" />
      </div>
    );
  }

  return (
    <div className="container-page py-8 max-w-3xl mx-auto">
      <h1 className="font-display text-3xl font-bold mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package size={64} className="mx-auto text-zinc-200 mb-6" />
          <p className="text-zinc-500 text-lg">No orders yet</p>
          <Link href="/products" className="btn-primary inline-block mt-6">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const style = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
            return (
              <div key={order.id} className="border border-zinc-200 p-6 hover:border-zinc-400 transition-colors">
                {/* Header row */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-display font-bold">{order.order_number}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{formatDate(order.created_at)}</p>
                  </div>
                  <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${style.bg} ${style.text}`}>
                    {order.status}
                  </span>
                </div>

                {/* Items preview */}
                <div className="flex gap-3 mb-4">
                  {order.items.slice(0, 4).map((item) => (
                    <div key={item.id} className="w-16 h-20 bg-zinc-100 flex-shrink-0 overflow-hidden">
                      {item.image_url ? (
                        <Image src={item.image_url} alt={item.product_name} width={64} height={80} className="object-cover w-full h-full" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xl">👕</div>
                      )}
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <div className="w-16 h-20 bg-zinc-100 flex items-center justify-center text-xs text-zinc-500 font-medium">
                      +{order.items.length - 4}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
                  <div className="text-sm">
                    <span className="text-zinc-500">{order.item_count} item{order.item_count !== 1 ? 's' : ''}</span>
                    <span className="mx-2 text-zinc-300">·</span>
                    <span className="font-bold">{formatCurrency(order.total)}</span>
                  </div>
                  {order.tracking_number && (
                    <span className="text-xs text-cyan-600 font-medium">
                      Tracking: {order.tracking_number}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
