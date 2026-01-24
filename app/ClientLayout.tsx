'use client';

import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Hide navbar and footer on shop pages (they have their own layout)
  const isShopPage = pathname?.startsWith('/shop/');

  return (
    <div className="min-h-screen flex flex-col">
      {!isShopPage && <Navbar />}
      <main className="flex-grow">
        {children}
      </main>
      {!isShopPage && <Footer />}
    </div>
  );
}
