'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ShoppingBag, User, Menu, X } from 'lucide-react';
import { useCartStore } from '@/lib/stores';
import { useAuthStore } from '@/lib/stores';

const NAV_LINKS = [
  { label: 'New', href: '/products?sort_by=newest' },
  { label: "Men's", href: '/products?category_slug=mens-tops' },
  { label: "Women's", href: '/products?category_slug=womens-tops' },
  { label: 'Accessories', href: '/products?category_slug=accessories' },
  { label: 'Sale', href: '/products?on_sale=true' },
];

export function Header() {
  const router = useRouter();
  const cart = useCartStore((s) => s.cart);
  const toggleDrawer = useCartStore((s) => s.toggleDrawer);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const count = cart?.item_count || 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/products?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setQuery('');
    }
  };

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-black text-white text-center text-xs py-2 font-medium tracking-widest uppercase">
        Free shipping on orders over $75
      </div>

      <header className="sticky top-0 z-50 bg-white border-b border-zinc-100">
        <div className="container-page">
          <div className="flex items-center justify-between h-16">
            {/* Mobile menu button */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden p-2 -ml-2">
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            {/* Logo */}
            <Link href="/" className="font-display text-2xl font-bold tracking-tight">
              XYLOFIT
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-sm font-medium text-zinc-600 hover:text-black transition-colors tracking-wide uppercase"
                >
                  {link.label === 'Sale' ? (
                    <span className="text-red-600">{link.label}</span>
                  ) : link.label}
                </Link>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1">
              <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 hover:bg-zinc-50 rounded-full transition">
                <Search size={20} />
              </button>
              <Link href={isAuthenticated ? '/profile' : '/auth/login'} className="p-2 hover:bg-zinc-50 rounded-full transition">
                <User size={20} />
              </Link>
              <button onClick={toggleDrawer} className="p-2 hover:bg-zinc-50 rounded-full transition relative">
                <ShoppingBag size={20} />
                {count > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-black text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {count > 99 ? '99' : count}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Search overlay */}
        {searchOpen && (
          <div className="absolute inset-x-0 top-full bg-white border-b shadow-lg p-6 animate-fade-in">
            <form onSubmit={handleSearch} className="container-page max-w-2xl mx-auto">
              <div className="flex items-center border-b-2 border-black pb-2">
                <Search size={20} className="text-zinc-400 mr-3" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products..."
                  className="flex-1 text-lg outline-none placeholder:text-zinc-400"
                />
                <button type="button" onClick={() => setSearchOpen(false)} className="p-1 ml-2">
                  <X size={18} />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="lg:hidden border-t bg-white animate-fade-in">
            <nav className="container-page py-4 flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold uppercase tracking-wider py-2"
                >
                  {link.label === 'Sale' ? <span className="text-red-600">{link.label}</span> : link.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
