'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle, CreditCard, MapPin, ChevronLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCartStore, useAuthStore } from '@/lib/stores';
import { authApi, ordersApi, formatCurrency } from '@/lib/api';
import type { Address, Order } from '@/types';

export default function CheckoutPage() {
  const { cart } = useCartStore();
  const isAuth = useAuthStore((s) => s.isAuthenticated);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddr, setSelectedAddr] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuth) { window.location.href = '/auth/login'; return; }
    authApi.getAddresses()
      .then((addrs) => {
        setAddresses(addrs);
        const def = addrs.find(a => a.is_default) || addrs[0];
        if (def) setSelectedAddr(def.id);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isAuth]);

  const shippingFee = (cart?.subtotal || 0) >= 75 ? 0 : 5.99;
  const total = (cart?.estimated_total || 0) + shippingFee;

  const handleCheckout = async () => {
    if (!selectedAddr) { toast.error('Please select a shipping address'); return; }
    setProcessing(true);
    try {
      const result = await ordersApi.checkout({
        shipping_address_id: selectedAddr,
        stripe_payment_method_id: 'pm_card_visa',
      });
      setOrder(result);
      toast.success('Order placed!');
    } catch (e: any) {
      toast.error(e?.message || 'Checkout failed');
    }
    setProcessing(false);
  };

  // ── Confirmation ───────────────────────────────────────
  if (order) {
    return (
      <div className="container-page max-w-lg mx-auto py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-green-500" />
        </div>
        <h1 className="font-display text-3xl font-bold">Order Confirmed!</h1>
        <p className="text-zinc-500 text-lg mt-2">{order.order_number}</p>
        <p className="text-zinc-500 mt-4">
          We'll send a confirmation email with tracking details once your order ships.
        </p>
        <div className="bg-zinc-50 p-6 mt-8 text-left">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-zinc-500">Items</span>
            <span>{order.item_count}</span>
          </div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-zinc-500">Shipping</span>
            <span>{order.shipping_fee > 0 ? formatCurrency(order.shipping_fee) : 'FREE'}</span>
          </div>
          <hr className="my-3" />
          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>
        <div className="flex flex-col gap-3 mt-8">
          <Link href="/orders" className="btn-primary text-center">View My Orders</Link>
          <Link href="/products" className="btn-secondary text-center">Continue Shopping</Link>
        </div>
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
    <div className="container-page py-8">
      <Link href="/cart" className="flex items-center gap-1 text-sm text-zinc-500 hover:text-black mb-6">
        <ChevronLeft size={16} /> Back to Bag
      </Link>

      <h1 className="font-display text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-5 gap-12">
        {/* Left — form */}
        <div className="lg:col-span-3 space-y-10">
          {/* Shipping */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <MapPin size={18} />
              <h2 className="font-display text-lg font-bold">Shipping Address</h2>
            </div>
            {addresses.length === 0 ? (
              <div className="border border-dashed border-zinc-300 p-8 text-center">
                <p className="text-zinc-500">No saved addresses</p>
                <button className="btn-secondary mt-4 text-xs">Add Address</button>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-4 p-5 border cursor-pointer transition-colors ${
                      selectedAddr === addr.id ? 'border-black bg-zinc-50' : 'border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddr === addr.id}
                      onChange={() => setSelectedAddr(addr.id)}
                      className="mt-1 accent-black"
                    />
                    <div>
                      <p className="font-medium text-sm">{addr.label || 'Address'}</p>
                      <p className="text-sm text-zinc-600 mt-0.5">{addr.line_1}{addr.line_2 ? `, ${addr.line_2}` : ''}</p>
                      <p className="text-sm text-zinc-600">{[addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* Payment */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <CreditCard size={18} />
              <h2 className="font-display text-lg font-bold">Payment Method</h2>
            </div>
            <div className="border border-zinc-200 p-5 flex items-center gap-4">
              <div className="w-12 h-8 bg-gradient-to-r from-blue-700 to-blue-500 rounded flex items-center justify-center">
                <span className="text-white text-[10px] font-bold">VISA</span>
              </div>
              <div>
                <p className="text-sm font-medium">•••• •••• •••• 4242</p>
                <p className="text-xs text-zinc-500">Test Card · Expires 12/28</p>
              </div>
            </div>
          </section>
        </div>

        {/* Right — summary */}
        <div className="lg:col-span-2">
          <div className="bg-zinc-50 p-8 sticky top-24">
            <h2 className="font-display text-lg font-bold mb-6">Order Summary</h2>

            {/* Item previews */}
            <div className="space-y-3 mb-6">
              {cart?.items.slice(0, 3).map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm">
                  <div className="w-10 h-10 bg-zinc-200 flex-shrink-0 rounded" />
                  <div className="flex-1 truncate">
                    <p className="truncate">{item.product_name}</p>
                    <p className="text-xs text-zinc-500">x{item.quantity}</p>
                  </div>
                  <span className="font-medium">{formatCurrency(item.line_total)}</span>
                </div>
              ))}
              {(cart?.items.length || 0) > 3 && (
                <p className="text-xs text-zinc-500">+ {(cart?.items.length || 0) - 3} more items</p>
              )}
            </div>

            <div className="space-y-2 text-sm border-t pt-4">
              <div className="flex justify-between">
                <span className="text-zinc-600">Subtotal</span>
                <span>{formatCurrency(cart?.subtotal || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">Shipping</span>
                <span className={shippingFee === 0 ? 'text-green-600 font-medium' : ''}>
                  {shippingFee === 0 ? 'FREE' : formatCurrency(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">Tax</span>
                <span>{formatCurrency(cart?.estimated_tax || 0)}</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={processing || !selectedAddr || !cart || cart.items.length === 0}
              className="btn-primary w-full mt-6 disabled:bg-zinc-300 disabled:text-zinc-500"
            >
              {processing ? 'Processing...' : `Place Order — ${formatCurrency(total)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
