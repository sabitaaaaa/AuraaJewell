import { useEffect, useState } from 'react';
import { productApi } from '../../lib/api';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    productApi.list({ limit: 50 }).then((r) => setProducts(r.data.data.items || []));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-8">Manage Products</h1>
      <div className="card-luxury overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gold-50 dark:bg-luxury-charcoal">
            <tr>
              <th className="text-left p-4">Product</th>
              <th className="text-left p-4">SKU</th>
              <th className="text-left p-4">Price</th>
              <th className="text-left p-4">Stock</th>
              <th className="text-left p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p: { id: string; name: string; sku: string; price: number; isActive: boolean; inventory?: { quantity: number } }) => (
              <tr key={p.id} className="border-t border-gold-100 dark:border-gold-900/30">
                <td className="p-4">{p.name}</td>
                <td className="p-4 text-gray-500">{p.sku}</td>
                <td className="p-4">${p.price.toLocaleString()}</td>
                <td className="p-4">{p.inventory?.quantity ?? 0}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-xs rounded ${p.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>
                    {p.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
