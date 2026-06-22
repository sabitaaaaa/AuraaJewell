import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BadgeCheck, Diamond, Gem, Sparkles, TrendingUp, ShieldCheck, Truck } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { analyticsApi, productApi } from '../lib/api';
import { mockCategories, MockProduct } from '../data/mockCatalog';

const stats = [
  { label: 'Orders fulfilled', value: '8.4k+', icon: Truck },
  { label: 'Verified reviews', value: '1.2k+', icon: BadgeCheck },
  { label: 'Gold purity standard', value: '18K / 950', icon: Diamond },
  { label: 'Repeat buyers', value: '68%', icon: TrendingUp },
];

const pillars = [
  { title: 'Curated luxury', text: 'Editorial-quality merchandising with premium photography and a focused jewelry assortment.', icon: Gem },
  { title: 'Secure by design', text: 'JWT auth, refresh-token flow, rate limiting, and payment checkpoints are built into the stack.', icon: ShieldCheck },
  { title: 'AI-assisted discovery', text: 'Recommendation surfaces, trending picks, and gift-driven filters reduce browsing friction.', icon: Sparkles },
];

const platformFeatures = [
  {
    title: 'Premium storefront',
    text: 'Luxury product storytelling, editorial imagery, and a responsive shopping experience.'
  },
  {
    title: 'Wishlist and cart',
    text: 'Persistent shopping actions with secure checkout and order history.'
  },
  {
    title: 'Admin dashboard',
    text: 'Revenue charts, product management, order oversight, and inventory visibility.'
  },
  {
    title: 'Virtual try-on',
    text: 'A polished placeholder for AR or camera-based product preview experiences.'
  },
  {
    title: 'Live analytics',
    text: 'Gold price, revenue tracking, and business metrics surfaced on the homepage.'
  },
  {
    title: 'Security-first',
    text: 'JWT auth, refresh tokens, RBAC, and gateway-ready architecture for production use.'
  },
];

export default function Home() {
  const [featured, setFeatured] = useState<MockProduct[]>([]);
  const [recommendations, setRecommendations] = useState<MockProduct[]>([]);
  const [goldPrice, setGoldPrice] = useState<number | null>(null);
  const [revenue, setRevenue] = useState<string>('186,420');

  useEffect(() => {
    productApi.list({ featured: true, limit: 4 }).then((r) => {
      const data = r.data?.data;
      const items = Array.isArray(data) ? data : data?.items || [];
      setFeatured(items);
    });

    productApi.recommendations().then((r) => setRecommendations((r.data?.data || []).slice(0, 4)));
    productApi.goldPrice().then((r) => setGoldPrice(r.data.data?.pricePerGram ?? null));
    analyticsApi.dashboard().then((r) => {
      const totalRevenue = r.data?.data?.totalRevenue;
      if (typeof totalRevenue === 'number') {
        setRevenue(totalRevenue.toLocaleString());
      }
    });
  }, []);

  return (
    <div className="space-y-24 pb-24">
      <section className="relative min-h-[92vh] overflow-hidden flex items-center">
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 bg-cover bg-center scale-105"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1617032215429-36a7e38b0ab6?auto=format&fit=crop&w=2000&q=80')" }}
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(201,162,39,0.28),_transparent_30%),linear-gradient(120deg,rgba(10,10,10,0.94),rgba(10,10,10,0.6),rgba(10,10,10,0.2))]" />
        </div>

        <div className="relative max-w-7xl mx-auto w-full px-6 py-20 md:py-28">
          <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-14 items-end">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75 }} className="max-w-3xl">
              <p className="text-gold-300 uppercase tracking-[0.4em] text-xs md:text-sm mb-5">Aura Gems // Modern heirlooms</p>
              <h1 className="font-display text-5xl md:text-7xl leading-[0.95] text-white max-w-2xl">
                Luxury jewelry designed to feel cinematic.
              </h1>
              <p className="mt-6 text-lg md:text-xl text-luxury-champagne/90 max-w-2xl">
                A single premium storefront for discovery, gifting, virtual try-on, secure checkout, and admin operations. Built to showcase real jewelry photography and a cloud-native commerce architecture.
              </p>

              <div className="flex flex-wrap gap-4 mt-10">
                <Link to="/shop" className="btn-gold inline-flex items-center gap-2">
                  Explore Collection <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/virtual-try-on" className="btn-outline border-white/40 text-white hover:bg-white/10">
                  Virtual Try-On
                </Link>
              </div>

              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-12">
                {stats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index, duration: 0.45 }}
                    className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-4 text-white/90"
                  >
                    <stat.icon className="w-5 h-5 text-gold-300 mb-3" />
                    <p className="text-xs uppercase tracking-[0.28em] text-white/55">{stat.label}</p>
                    <p className="font-display text-2xl mt-2 text-white">{stat.value}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }} className="space-y-5">
              <div className="rounded-[2rem] border border-white/10 bg-white/8 backdrop-blur-xl p-5 shadow-2xl shadow-black/30">
                <div className="aspect-[4/5] rounded-[1.5rem] overflow-hidden relative">
                  <img
                    src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80"
                    alt="Luxury ring showcase"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <p className="text-xs uppercase tracking-[0.3em] text-gold-300">Signature piece</p>
                    <h2 className="font-display text-3xl mt-2">Celestial Diamond Ring</h2>
                    <p className="text-sm text-white/75 mt-2">Halo-set brilliance with GIA-style clarity and bridal-worthy craftsmanship.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="card-luxury p-5 bg-white/10 text-white border-white/10">
                  <p className="text-xs uppercase tracking-[0.28em] text-white/60">Live gold price</p>
                  <p className="font-display text-4xl mt-2 text-gold-300">${goldPrice?.toFixed(2) || '84.75'}/g</p>
                  <p className="text-sm text-white/65 mt-2">Updated from the product service or local fallback.</p>
                </div>
                <div className="card-luxury p-5 bg-white/10 text-white border-white/10">
                  <p className="text-xs uppercase tracking-[0.28em] text-white/60">Revenue signal</p>
                  <p className="font-display text-4xl mt-2 text-white">${revenue}</p>
                  <p className="text-sm text-white/65 mt-2">Admin analytics preview for portfolio credibility.</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6">
        <div className="flex items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-gold-500 uppercase tracking-[0.32em] text-xs mb-2">Shop by mood</p>

        <section id="features" className="max-w-7xl mx-auto px-6 scroll-mt-28">
          <div className="flex items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-gold-500 uppercase tracking-[0.32em] text-xs mb-2">Platform features</p>
              <h2 className="font-display text-4xl">Everything the app currently exposes.</h2>
            </div>
            <p className="max-w-xl text-gray-600 dark:text-gray-300 text-sm md:text-base leading-relaxed">
              These are the visible features on the single storefront. If something is not showing in the UI, it is usually behind an auth guard or still in the backend layer.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {platformFeatures.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.05 * index }}
                className="card-luxury p-6"
              >
                <p className="text-xs uppercase tracking-[0.28em] text-gold-500 mb-3">Feature {String(index + 1).padStart(2, '0')}</p>
                <h3 className="font-display text-2xl mb-3">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{feature.text}</p>
              </motion.div>
            ))}
          </div>
        </section>
            <h2 className="font-display text-4xl">Jewelry collections that feel editorial.</h2>
          </div>
          <Link to="/shop" className="hidden md:inline-flex btn-outline items-center gap-2">
            Browse all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
          {mockCategories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.08 * index }}
              className="group relative overflow-hidden rounded-[1.75rem] min-h-[320px] shadow-xl"
            >
              <img src={category.image} alt={category.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="text-xs uppercase tracking-[0.32em] text-gold-300">{category.slug}</p>
                <h3 className="font-display text-3xl mt-2">{category.name}</h3>
                <p className="text-sm text-white/75 mt-2">{category.description}</p>
                <Link to={`/shop?category=${category.slug}`} className="inline-flex mt-5 text-sm uppercase tracking-[0.28em] text-gold-300 group-hover:text-gold-200">
                  Discover
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 grid lg:grid-cols-3 gap-6">
        {pillars.map((pillar, index) => (
          <motion.div
            key={pillar.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.06 * index }}
            className="card-luxury p-7"
          >
            <pillar.icon className="w-8 h-8 text-gold-500 mb-4" />
            <h3 className="font-display text-2xl mb-3">{pillar.title}</h3>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{pillar.text}</p>
          </motion.div>
        ))}
      </section>

      <section className="bg-luxury-charcoal text-luxury-cream py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-gold-300 uppercase tracking-[0.32em] text-xs mb-2">Curated favorites</p>
              <h2 className="font-display text-4xl">Featured pieces with actual product photography.</h2>
            </div>
            <Link to="/shop" className="btn-outline border-white/30 text-white hover:bg-white/10 inline-flex items-center gap-2">
              All products <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 grid lg:grid-cols-[0.95fr_1.05fr] gap-8 items-start">
        <div className="card-luxury p-8">
          <p className="text-gold-500 uppercase tracking-[0.32em] text-xs mb-3">AI recommendations</p>
          <h2 className="font-display text-4xl mb-4">Picked for repeat visits, gifting, and occasion wear.</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
            The recommendation rail is already wired to the product service and falls back to curated items locally, so the UX remains useful even when the backend is offline.
          </p>
          <Link to="/shop" className="btn-gold inline-flex items-center gap-2">
            Continue browsing <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {recommendations.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
