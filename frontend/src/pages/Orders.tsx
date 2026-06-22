import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '../lib/api';
import { useAuthStore } from '../store/useAuthStore';

interface OrderItem {
  id?: string;
}

interface OrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
}

export default function Orders() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    orderApi.list().then((r) => setOrders(r.data.data.items || []));

    const wsUrl = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/api/orders/ws?userId=${user?.id}`;
    try {
      const ws = new WebSocket(wsUrl);
      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.type === 'order_update') {
          setOrders((prev) =>
            prev.map((o) => (o.id === msg.data.id ? (msg.data as OrderSummary) : o))
          );
        }
      };
      return () => ws.close();
    } catch { /* ws optional in dev */ }
  }, [user?.id]);

  const statusColor: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    CONFIRMED: 'bg-blue-100 text-blue-800',
    PROCESSING: 'bg-purple-100 text-purple-800',
    SHIPPED: 'bg-indigo-100 text-indigo-800',
    DELIVERED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-8">Order History</h1>
      {orders.length === 0 ? (
        <p className="text-gray-500">No orders yet. <Link to="/shop" className="text-gold-500">Start shopping</Link></p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="card-luxury p-6 flex justify-between items-center">
              <div>
                <p className="font-medium">{order.orderNumber}</p>
                <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()} · {order.items.length} items</p>
              </div>
              <div className="text-right">
                <span className={`px-2 py-1 text-xs rounded ${statusColor[order.status] || ''}`}>{order.status}</span>
                <p className="font-medium mt-1">${order.total.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
