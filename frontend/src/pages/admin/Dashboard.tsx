import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Package, ShoppingCart, DollarSign, Users } from 'lucide-react';
import { analyticsApi } from '../../lib/api';

export default function AdminDashboard() {
  const [data, setData] = useState<{
    totalRevenue: number;
    totalOrders: number;
    revenueChart: { date: string; revenue: number; orders: number }[];
  } | null>(null);

  useEffect(() => {
    analyticsApi.dashboard().then((r) => setData(r.data.data));
  }, []);

  const stats = [
    { label: 'Revenue', value: `$${(data?.totalRevenue || 0).toLocaleString()}`, icon: DollarSign },
    { label: 'Orders', value: data?.totalOrders || 0, icon: ShoppingCart },
    { label: 'Products', value: '—', icon: Package, link: '/admin/products' },
    { label: 'Users', value: '—', icon: Users },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-8">Admin Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((s) => (
          <div key={s.label} className="card-luxury p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">{s.label}</p>
                <p className="font-display text-2xl mt-1">{s.value}</p>
              </div>
              <s.icon className="w-8 h-8 text-gold-400/50" />
            </div>
            {s.link && <Link to={s.link} className="text-xs text-gold-500 mt-2 inline-block">Manage →</Link>}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="card-luxury p-6">
          <h2 className="font-display text-xl mb-6">Revenue (30 days)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data?.revenueChart || []}>
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#C9A227" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card-luxury p-6">
          <h2 className="font-display text-xl mb-6">Orders (30 days)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data?.revenueChart || []}>
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="orders" fill="#B8860B" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex gap-4 mt-8">
        <Link to="/admin/products" className="btn-gold">Manage Products</Link>
        <Link to="/admin/orders" className="btn-outline">Manage Orders</Link>
      </div>
    </div>
  );
}
