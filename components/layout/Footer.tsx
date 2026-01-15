import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-gray-800 via-gray-900 to-gray-800 text-white py-12 mt-auto border-t-4 border-primary-600">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-2xl font-bold mb-4 text-white">🛍️ SKStore</h3>
            <p className="text-gray-300 leading-relaxed">
              Your one-stop shop for quality products at amazing prices. Shop with confidence!
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold mb-4 text-lg text-white">Quick Links</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/products" className="text-gray-300 hover:text-primary-400 transition-all duration-300 hover:translate-x-2 inline-block">
                  → Products
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-gray-300 hover:text-primary-400 transition-all duration-300 hover:translate-x-2 inline-block">
                  → About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-300 hover:text-primary-400 transition-all duration-300 hover:translate-x-2 inline-block">
                  → Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-bold mb-4 text-lg text-white">Customer Service</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/help" className="text-gray-300 hover:text-primary-400 transition-all duration-300 hover:translate-x-2 inline-block">
                  → Help Center
                </Link>
              </li>
              <li>
                <Link href="/returns" className="text-gray-300 hover:text-primary-400 transition-all duration-300 hover:translate-x-2 inline-block">
                  → Returns
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="text-gray-300 hover:text-primary-400 transition-all duration-300 hover:translate-x-2 inline-block">
                  → Shipping Info
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-bold mb-4 text-lg text-white">Legal</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/privacy" className="text-gray-300 hover:text-primary-400 transition-all duration-300 hover:translate-x-2 inline-block">
                  → Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-gray-300 hover:text-primary-400 transition-all duration-300 hover:translate-x-2 inline-block">
                  → Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-10 pt-8 text-center">
          <p className="text-gray-300">© {new Date().getFullYear()} <span className="font-bold text-primary-400">SKStore</span>. All rights reserved. Made with ❤️</p>
        </div>
      </div>
    </footer>
  );
}
