import { Outlet, Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Heart, User, Moon, Sun, Menu, X, Gem, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const cartCount = useCartStore((s) => s.count());
  const user = useAuthStore((s) => s.user);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const { dark, toggle } = useThemeStore();

  const nav = [
    { to: '/#features', label: 'Features' },
    { to: '/shop', label: 'Collection' },
    { to: '/wishlist', label: 'Wishlist' },
    { to: '/orders', label: 'Orders' },
    { to: '/virtual-try-on', label: 'Virtual Try-On' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <div className="hidden md:block bg-luxury-black text-luxury-champagne text-xs tracking-[0.28em] uppercase border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between">
          <span>Complimentary insured shipping on orders above $1,000</span>
          <span className="flex items-center gap-2 text-gold-300">
            <Sparkles className="w-3.5 h-3.5" /> Luxury commerce storefront
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-50 bg-white/85 dark:bg-luxury-black/85 backdrop-blur-xl border-b border-gold-200/20 dark:border-gold-800/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-20 gap-4">
            <Link to="/" className="flex items-center gap-3 group shrink-0">
              <Gem className="w-8 h-8 text-gold-500 group-hover:text-gold-400 transition-colors" />
              <div>
                <span className="font-display text-2xl font-semibold tracking-[0.24em] block">AURA GEMS</span>
                <span className="text-[10px] uppercase tracking-[0.32em] text-gray-500 dark:text-gray-400">Luxury jewelry commerce</span>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-7">
              {nav.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`text-xs tracking-[0.28em] uppercase transition-colors hover:text-gold-500 ${
                    location.pathname.startsWith(item.to) ? 'text-gold-500' : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              {isAdmin() && (
                <Link to="/admin" className="text-xs tracking-[0.28em] uppercase text-gold-500">
                  Admin
                </Link>
              )}
            </nav>

            <div className="flex items-center gap-2 sm:gap-4">
              <button onClick={toggle} className="p-2.5 rounded-full hover:bg-gold-100/70 dark:hover:bg-gold-900/20 transition-colors" aria-label="Toggle theme">
                {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <Link to="/wishlist" className="p-2.5 rounded-full hover:bg-gold-100/70 dark:hover:bg-gold-900/20 transition-colors hidden sm:block">
                <Heart className="w-5 h-5" />
              </Link>
              <Link to="/cart" className="p-2.5 rounded-full hover:bg-gold-100/70 dark:hover:bg-gold-900/20 transition-colors relative">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gold-500 text-luxury-black text-[11px] rounded-full flex items-center justify-center font-medium">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link to={user ? '/profile' : '/login'} className="p-2.5 rounded-full hover:bg-gold-100/70 dark:hover:bg-gold-900/20 transition-colors">
                <User className="w-5 h-5" />
              </Link>
              <button className="lg:hidden p-2.5 rounded-full hover:bg-gold-100/70 dark:hover:bg-gold-900/20 transition-colors" onClick={() => setMenuOpen(!menuOpen)}>
                {menuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {menuOpen && (
          <nav className="lg:hidden border-t border-gold-200/20 dark:border-gold-800/20 py-4 px-6 flex flex-col gap-4 bg-white/95 dark:bg-luxury-black/95">
            {nav.map((item) => (
              <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)} className="tracking-[0.28em] uppercase text-sm">
                {item.label}
              </Link>
            ))}
            {isAdmin() && (
              <Link to="/admin" onClick={() => setMenuOpen(false)} className="tracking-[0.28em] uppercase text-sm text-gold-500">
                Admin
              </Link>
            )}
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-luxury-charcoal text-luxury-cream mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Gem className="w-6 h-6 text-gold-400" />
              <span className="font-display text-xl tracking-[0.28em]">AURA GEMS</span>
            </div>
            <p className="text-sm text-luxury-champagne/80 leading-relaxed">
              Timeless jewelry, luxury commerce UX, and cloud-ready architecture in one polished storefront.
            </p>
          </div>
          <div>
            <h4 className="font-display text-lg mb-4 text-gold-400">Explore</h4>
            <ul className="space-y-2 text-sm text-luxury-champagne/80">
              <li><Link to="/shop">All Jewelry</Link></li>
              <li><Link to="/shop?category=rings">Rings</Link></li>
              <li><Link to="/shop?category=necklaces">Necklaces</Link></li>
              <li><Link to="/virtual-try-on">Virtual Try-On</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-lg mb-4 text-gold-400">Operations</h4>
            <ul className="space-y-2 text-sm text-luxury-champagne/80">
              <li><Link to="/orders">Order tracking</Link></li>
              <li><Link to="/admin">Admin dashboard</Link></li>
              <li>Secure checkout</li>
              <li>Real-time alerts</li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-lg mb-4 text-gold-400">Newsletter</h4>
            <p className="text-sm text-luxury-champagne/80 mb-3">Exclusive drops, styling notes, and seasonal offers.</p>
            <div className="flex">
              <input type="email" placeholder="Your email" className="flex-1 px-3 py-2 bg-luxury-black/50 border border-gold-800/50 text-sm outline-none focus:border-gold-400" />
              <button className="px-4 bg-gold-500 text-luxury-black text-sm font-medium">Join</button>
            </div>
          </div>
        </div>
        <div className="border-t border-gold-800/30 py-6 text-center text-xs text-luxury-champagne/60">
          © {new Date().getFullYear()} Aura Gems. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
