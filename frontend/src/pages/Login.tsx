import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch {
      toast.error('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6">
      <div className="card-luxury p-10 w-full max-w-md">
        <h1 className="font-display text-3xl text-center mb-8">Sign In</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" className="input-luxury" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" className="input-luxury" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" disabled={loading} className="btn-gold w-full">{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
        <p className="text-center text-sm mt-6 text-gray-500">
          No account? <Link to="/register" className="text-gold-500 hover:underline">Create one</Link>
        </p>
        <p className="text-center text-xs mt-4 text-gray-400">Demo: admin@auragems.com / Admin@123</p>
      </div>
    </div>
  );
}
