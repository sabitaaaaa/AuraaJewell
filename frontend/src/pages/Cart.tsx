import { Link } from 'react-router-dom';
import { Trash2, ArrowRight } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';

export default function Cart() {
  const { items, removeItem, updateQuantity, total, clear } = useCartStore();
  const subtotal = total();
  const shipping = subtotal > 1000 ? 0 : 25;
  const tax = subtotal * 0.08;
  const grandTotal = subtotal + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-3xl">Your cart is empty</h1>
        <Link to="/shop" className="btn-gold inline-flex mt-8">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-12">Shopping Cart</h1>
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => (
            <div key={item.productId} className="card-luxury p-6 flex gap-6">
              <img src={item.image} alt={item.name} className="w-24 h-24 object-cover" />
              <div className="flex-1">
                <h3 className="font-display text-lg">{item.name}</h3>
                <p className="text-gold-500 mt-1">${item.price.toLocaleString()}</p>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex border border-gold-200/50">
                    <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="px-3 py-1">−</button>
                    <span className="px-3 py-1">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="px-3 py-1">+</button>
                  </div>
                  <button onClick={() => removeItem(item.productId)} className="text-red-500 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="font-medium">${(item.price * item.quantity).toLocaleString()}</p>
            </div>
          ))}
          <button onClick={clear} className="text-sm text-gray-500 hover:text-red-500">Clear cart</button>
        </div>

        <div className="card-luxury p-8 h-fit">
          <h2 className="font-display text-xl mb-6">Order Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `$${shipping}`}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>${tax.toFixed(2)}</span></div>
            <div className="border-t border-gold-200/30 pt-3 flex justify-between font-medium text-lg">
              <span>Total</span><span>${grandTotal.toFixed(2)}</span>
            </div>
          </div>
          <Link to="/checkout" className="btn-gold w-full flex items-center justify-center gap-2 mt-8">
            Checkout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
