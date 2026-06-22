import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Sparkles, Star, ShoppingBag, Heart, ShieldCheck, RotateCw, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import ProductCard from '../components/ProductCard';
import { productApi, reviewApi } from '../lib/api';
import { useCartStore } from '../store/useCartStore';
import { MockProduct, MockReview } from '../data/mockCatalog';

interface ReviewStats {
  reviews: MockReview[];
  averageRating: number;
}

export default function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState<MockProduct | null>(null);
  const [recommendations, setRecommendations] = useState<MockProduct[]>([]);
  const [reviews, setReviews] = useState<ReviewStats | null>(null);
  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    if (!slug) return;
    productApi.getBySlug(slug).then((r) => {
      const fetched = r.data.data as MockProduct;
      setProduct(fetched);
      setSelectedImage(fetched.images?.[0] || '');
      productApi.recommendations(fetched.id).then((rec) => setRecommendations(rec.data.data || []));
      reviewApi.getByProduct(fetched.id).then((rev) => setReviews(rev.data.data as ReviewStats));
    });
  }, [slug]);

  const available = useMemo(() => {
    if (!product) return 0;
    return product.inventory.quantity - product.inventory.reserved;
  }, [product]);

  if (!product) {
    return (
      <div className="flex justify-center py-32">
        <div className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const images = product.images || [];
  const heroImage = selectedImage || images[0];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-16">
      <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-start">
        <div className="space-y-4">
          <div className="card-luxury overflow-hidden">
            <div className="aspect-square bg-black/5 dark:bg-white/5">
              <img src={heroImage} alt={product.name} className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {images.map((image) => (
              <button key={image} type="button" onClick={() => setSelectedImage(image)} className={`rounded-2xl overflow-hidden border transition-all ${selectedImage === image ? 'border-gold-400 ring-2 ring-gold-300/30' : 'border-gold-100 dark:border-gold-900/40'}`}>
                <img src={image} alt={`${product.name} preview`} className="h-24 w-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-gold-500 text-sm uppercase tracking-[0.3em]">{product.metalType}</p>
          <h1 className="font-display text-4xl md:text-5xl mt-2">{product.name}</h1>
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            {reviews && (
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.round(reviews.averageRating) ? 'fill-gold-400 text-gold-400' : 'text-gray-300'}`} />
                ))}
              </div>
            )}
            <span className="text-sm text-gray-500">{reviews?.reviews.length || product.reviewsCount} reviews</span>
            <span className="text-sm text-gold-500 uppercase tracking-[0.24em]">{available > 0 ? `${available} in stock` : 'Sold out'}</span>
          </div>

          <p className="font-display text-4xl mt-6">${product.price.toLocaleString()}</p>
          {product.comparePrice && <p className="text-sm text-gray-500 line-through mt-1">${product.comparePrice.toLocaleString()}</p>}
          <p className="mt-6 text-gray-600 dark:text-gray-300 leading-relaxed text-lg">{product.description}</p>

          <div className="grid sm:grid-cols-2 gap-4 mt-8">
            <div className="card-luxury p-4">
              <ShieldCheck className="w-5 h-5 text-gold-500 mb-2" />
              <p className="text-sm uppercase tracking-[0.24em] text-gray-500">Certification</p>
              <p className="mt-1">{product.certification}</p>
            </div>
            <div className="card-luxury p-4">
              <Truck className="w-5 h-5 text-gold-500 mb-2" />
              <p className="text-sm uppercase tracking-[0.24em] text-gray-500">Delivery</p>
              <p className="mt-1">Insured shipping and secure packaging</p>
            </div>
            <div className="card-luxury p-4">
              <RotateCw className="w-5 h-5 text-gold-500 mb-2" />
              <p className="text-sm uppercase tracking-[0.24em] text-gray-500">Returns</p>
              <p className="mt-1">14-day easy return window</p>
            </div>
            <div className="card-luxury p-4">
              <Sparkles className="w-5 h-5 text-gold-500 mb-2" />
              <p className="text-sm uppercase tracking-[0.24em] text-gray-500">Style notes</p>
              <p className="mt-1">Designed for editorial layering and premium gifting</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-8 text-sm">
            <div>
              <span className="text-gray-500 uppercase tracking-[0.24em] text-xs">Gemstone</span>
              <p className="mt-1">{product.gemstone}</p>
            </div>
            <div>
              <span className="text-gray-500 uppercase tracking-[0.24em] text-xs">Purity</span>
              <p className="mt-1">{product.purity}</p>
            </div>
            <div>
              <span className="text-gray-500 uppercase tracking-[0.24em] text-xs">Weight</span>
              <p className="mt-1">{product.weight}g</p>
            </div>
            <div>
              <span className="text-gray-500 uppercase tracking-[0.24em] text-xs">SKU</span>
              <p className="mt-1">{product.sku}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch gap-4 mt-8">
            <div className="flex border border-gold-200/50 dark:border-gold-800/50 rounded-2xl overflow-hidden">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-3">−</button>
              <span className="px-4 py-3 min-w-[3rem] text-center">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="px-4 py-3">+</button>
            </div>
            <button
              className="btn-gold flex-1 flex items-center justify-center gap-2 rounded-2xl"
              disabled={available < qty}
              onClick={() => {
                addItem({
                  productId: product.id,
                  name: product.name,
                  price: product.price,
                  quantity: qty,
                  image: heroImage,
                  sku: product.sku,
                });
                toast.success('Added to cart');
              }}
            >
              <ShoppingBag className="w-4 h-4" /> Add to Cart
            </button>
            <button className="p-3 border border-gold-200/50 dark:border-gold-800/50 rounded-2xl hover:text-gold-500">
              <Heart className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {product.highlights?.length > 0 && (
        <section className="grid lg:grid-cols-[0.8fr_1.2fr] gap-8 items-start">
          <div>
            <p className="text-gold-500 uppercase tracking-[0.28em] text-xs mb-3">Why it stands out</p>
            <h2 className="font-display text-3xl">Premium materials with an editorial finish.</h2>
            <p className="mt-4 text-gray-600 dark:text-gray-300 leading-relaxed">
              This product card is designed to communicate craftsmanship, availability, and trust signals in one place.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {product.highlights.map((highlight) => (
              <div key={highlight} className="card-luxury p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-gray-500">Highlight</p>
                <p className="font-display text-2xl mt-2">{highlight}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {reviews && (
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-gold-500 uppercase tracking-[0.28em] text-xs mb-2">Customer reviews</p>
              <h2 className="font-display text-3xl">Rated {reviews.averageRating.toFixed(1)} by verified buyers</h2>
            </div>
          </div>
          <div className="grid lg:grid-cols-3 gap-4">
            {reviews.reviews.slice(0, 3).map((review) => (
              <div key={review.id} className="card-luxury p-5">
                <div className="flex items-center gap-1 text-gold-500 mb-3">
                  {[...Array(review.rating)].map((_, index) => (
                    <Star key={index} className="w-4 h-4 fill-gold-400 text-gold-400" />
                  ))}
                </div>
                <h3 className="font-display text-xl">{review.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{review.author}</p>
                <p className="text-gray-600 dark:text-gray-300 mt-3 leading-relaxed">{review.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {recommendations.length > 0 && (
        <section className="space-y-6">
          <div>
            <p className="text-gold-500 uppercase tracking-[0.28em] text-xs mb-2">You may also like</p>
            <h2 className="font-display text-3xl">Recommended pairings and similar styles</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {recommendations.slice(0, 4).map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
