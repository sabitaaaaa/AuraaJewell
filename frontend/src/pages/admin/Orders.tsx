import { useEffect, useState } from 'react';
import { orderApi } from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  const load = () => orderApi.list({ all: true }).then((r) => setOrders(r.data.data.items || []));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    try {
      await orderApi.updateStatus(id, { status });
      toast.success(`Status updated to ${status}`);
      load();
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-8">Manage Orders</h1>
      <div className="space-y-4">
        {orders.map((o: { id: string; orderNumber: string; email: string; status: string; total: number; createdAt: string }) => (
          <div key={o.id} className="card-luxury p-6 flex flex-wrap justify-between items-center gap-4">
            <div>
              <p className="font-medium">{o.orderNumber}</p>
              <p className="text-sm text-gray-500">{o.email} · {new Date(o.createdAt).toLocaleString()}</p>
            </div>
            <p className="font-medium">${o.total.toFixed(2)}</p>
            <select
              value={o.status}
              onChange={(e) => updateStatus(o.id, e.target.value)}
              className="input-luxury w-auto"
            >
              {['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
