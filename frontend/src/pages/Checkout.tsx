import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { orderApi, paymentApi, productApi } from '../lib/api';

export default function Checkout() {
  const navigate = useNavigate();
  const { items, total, clear } = useCartStore();
  const user = useAuthStore((s) => s.user);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US',
  });

  const subtotal = total();
  const shipping = subtotal > 1000 ? 0 : 25;
  const tax = (subtotal - discount) * 0.08;
  const grandTotal = subtotal - discount + shipping + tax;

  const applyCoupon = async () => {
    try {
      const { data } = await productApi.validateCoupon(coupon, subtotal);
      setDiscount(data.data.discount);
      toast.success('Coupon applied!');
    } catch {
      toast.error('Invalid coupon');
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: orderData } = await orderApi.create({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        shippingAddress: address,
        couponCode: coupon || undefined,
      });

      const { data: paymentData } = await paymentApi.checkout({
        orderId: orderData.data.id,
        amount: grandTotal,
        email: user!.email,
        successUrl: `${window.location.origin}/orders?success=true`,
        cancelUrl: `${window.location.origin}/cart`,
      });

      clear();
      if (paymentData.data.url) {
        window.location.href = paymentData.data.url;
      } else {
        toast.success('Order placed!');
        navigate('/orders');
      }
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-12">Secure Checkout</h1>
      <form onSubmit={handleCheckout} className="space-y-8">
        <div className="card-luxury p-8">
          <h2 className="font-display text-xl mb-6">Shipping Address</h2>
          <div className="grid gap-4">
            <input className="input-luxury" placeholder="Street" required value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
            <div className="grid grid-cols-2 gap-4">
              <input className="input-luxury" placeholder="City" required value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
              <input className="input-luxury" placeholder="State" required value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <input className="input-luxury" placeholder="ZIP" required value={address.zipCode} onChange={(e) => setAddress({ ...address, zipCode: e.target.value })} />
              <input className="input-luxury" placeholder="Country" required value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} />
            </div>
          </div>
        </div>

        <div className="card-luxury p-8">
          <h2 className="font-display text-xl mb-4">Coupon Code</h2>
          <div className="flex gap-2">
            <input className="input-luxury flex-1" placeholder="Enter code" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
            <button type="button" onClick={applyCoupon} className="btn-outline">Apply</button>
          </div>
        </div>

        <div className="card-luxury p-8">
          <div className="flex justify-between text-lg font-medium">
            <span>Total</span>
            <span>${grandTotal.toFixed(2)}</span>
          </div>
          <button type="submit" disabled={loading} className="btn-gold w-full mt-6 disabled:opacity-50">
            {loading ? 'Processing...' : 'Pay with Stripe'}
          </button>
        </div>
      </form>
    </div>
  );
}
