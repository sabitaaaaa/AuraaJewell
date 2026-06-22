import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCartStore } from '../store/useCartStore';
import toast from 'react-hot-toast';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  metalType?: string;
  averageRating?: number;
}

export default function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.images[0],
    });
    toast.success('Added to cart');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group card-luxury overflow-hidden"
    >
      <Link to={`/product/${product.slug}`} className="block relative aspect-square overflow-hidden">
        <img
          src={product.images[0] || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button className="p-2 bg-white/90 dark:bg-luxury-charcoal/90 rounded-full hover:text-gold-500">
            <Heart className="w-4 h-4" />
          </button>
          <button onClick={handleAdd} className="p-2 bg-white/90 dark:bg-luxury-charcoal/90 rounded-full hover:text-gold-500">
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
        {product.comparePrice && product.comparePrice > product.price && (
          <span className="absolute top-4 left-4 px-2 py-1 bg-gold-500 text-luxury-black text-xs font-medium uppercase">
            Sale
          </span>
        )}
      </Link>
      <div className="p-5">
        {product.metalType && (
          <p className="text-xs text-gold-600 dark:text-gold-400 uppercase tracking-widest mb-1">{product.metalType}</p>
        )}
        <Link to={`/product/${product.slug}`}>
          <h3 className="font-display text-lg hover:text-gold-500 transition-colors">{product.name}</h3>
        </Link>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-baseline gap-2">
            <span className="font-medium">${product.price.toLocaleString()}</span>
            {product.comparePrice && (
              <span className="text-sm text-gray-400 line-through">${product.comparePrice.toLocaleString()}</span>
            )}
          </div>
          {(product.averageRating ?? 0) > 0 && (
            <span className="text-xs text-gold-500">★ {(product.averageRating ?? 0).toFixed(1)}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
