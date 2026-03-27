import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-zinc-950 text-zinc-400 mt-20">
      <div className="container-page py-16 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <h4 className="text-white font-display text-lg font-bold mb-4">XYLOFIT</h4>
          <p className="text-sm leading-relaxed">
            Performance-driven fitness apparel. Engineered for training, designed for lifestyle.
          </p>
        </div>
        <div>
          <h5 className="text-white text-xs font-semibold uppercase tracking-widest mb-4">Shop</h5>
          <ul className="space-y-2 text-sm">
            <li><Link href="/products?sort_by=newest" className="hover:text-white transition-colors">New Arrivals</Link></li>
            <li><Link href="/products?category_slug=mens-tops" className="hover:text-white transition-colors">Men</Link></li>
            <li><Link href="/products?category_slug=womens-tops" className="hover:text-white transition-colors">Women</Link></li>
            <li><Link href="/products?category_slug=accessories" className="hover:text-white transition-colors">Accessories</Link></li>
            <li><Link href="/products?on_sale=true" className="hover:text-white transition-colors text-red-400">Sale</Link></li>
          </ul>
        </div>
        <div>
          <h5 className="text-white text-xs font-semibold uppercase tracking-widest mb-4">Help</h5>
          <ul className="space-y-2 text-sm">
            <li><span className="hover:text-white transition-colors cursor-pointer">FAQ</span></li>
            <li><span className="hover:text-white transition-colors cursor-pointer">Shipping</span></li>
            <li><span className="hover:text-white transition-colors cursor-pointer">Returns</span></li>
            <li><span className="hover:text-white transition-colors cursor-pointer">Size Guide</span></li>
            <li><span className="hover:text-white transition-colors cursor-pointer">Contact Us</span></li>
          </ul>
        </div>
        <div>
          <h5 className="text-white text-xs font-semibold uppercase tracking-widest mb-4">Stay Connected</h5>
          <p className="text-sm mb-4">Get 10% off your first order.</p>
          <div className="flex">
            <input
              type="email"
              placeholder="Email address"
              className="flex-1 bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
            />
            <button className="bg-white text-black px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-zinc-200 transition-colors">
              Join
            </button>
          </div>
        </div>
      </div>
      <div className="border-t border-zinc-800">
        <div className="container-page py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>&copy; {new Date().getFullYear()} Xylofit. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="cursor-pointer hover:text-white transition-colors">Privacy</span>
            <span className="cursor-pointer hover:text-white transition-colors">Terms</span>
            <span className="cursor-pointer hover:text-white transition-colors">Accessibility</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
