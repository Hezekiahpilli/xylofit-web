import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { Providers } from '@/components/layout/Providers';

export const metadata: Metadata = {
  title: 'Xylofit — Premium Fitness Apparel',
  description: 'Shop performance-driven workout clothing. Engineered for training, designed for lifestyle.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-zinc-900 antialiased">
        <Providers>
          <Header />
          <main className="min-h-screen">{children}</main>
          <CartDrawer />
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
