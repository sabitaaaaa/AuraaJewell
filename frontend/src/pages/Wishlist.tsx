import { useEffect, useState } from 'react';
import { authApi, productApi } from '../lib/api';
import ProductCard from '../components/ProductCard';
import { useAuthStore } from '../store/useAuthStore';

interface WishlistProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
}

export default function Wishlist() {
  const user = useAuthStore((s) => s.user);
  const [products, setProducts] = useState<WishlistProduct[]>([]);

  useEffect(() => {
    if (!user) return;
    authApi.wishlist().then(async (r) => {
      const ids: string[] = r.data.data || [];
      const items = await Promise.all(
        ids.map((id) => productApi.get(id).then((res) => res.data.data as WishlistProduct).catch(() => null))
      );
      setProducts(items.filter((item): item is WishlistProduct => item !== null));
    });
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-8">Wishlist</h1>
      {products.length === 0 ? (
        <p className="text-gray-500">Your wishlist is empty.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
