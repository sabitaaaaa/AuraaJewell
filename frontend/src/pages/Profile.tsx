import { useAuthStore } from '../store/useAuthStore';

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl mb-8">My Profile</h1>
      <div className="card-luxury p-8 space-y-4">
        <div><span className="text-gray-500 text-sm">Name</span><p className="font-display text-xl">{user?.firstName} {user?.lastName}</p></div>
        <div><span className="text-gray-500 text-sm">Email</span><p>{user?.email}</p></div>
        <div><span className="text-gray-500 text-sm">Role</span><p className="capitalize">{user?.role?.toLowerCase().replace('_', ' ')}</p></div>
        <div><span className="text-gray-500 text-sm">Verified</span><p>{user?.isEmailVerified ? 'Yes' : 'Pending'}</p></div>
        <button onClick={logout} className="btn-outline mt-4">Sign Out</button>
      </div>
    </div>
  );
}
