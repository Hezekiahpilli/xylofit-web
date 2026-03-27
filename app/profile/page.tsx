'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, MapPin, CreditCard, Package, Bell, HelpCircle, LogOut, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/lib/stores';

function MenuItem({ icon: Icon, label, href, danger }: { icon: any; label: string; href?: string; danger?: boolean }) {
  const Wrapper = href ? Link : 'div';
  return (
    <Wrapper
      href={href || '#'}
      className={`flex items-center justify-between py-4 px-1 border-b border-zinc-100 cursor-pointer hover:bg-zinc-50 transition-colors -mx-1 px-2 ${danger ? 'text-red-600' : ''}`}
    >
      <div className="flex items-center gap-3">
        <Icon size={18} className={danger ? 'text-red-500' : 'text-zinc-400'} />
        <span className="text-sm font-medium">{label}</span>
      </div>
      <ChevronRight size={16} className="text-zinc-300" />
    </Wrapper>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  if (!isAuthenticated) {
    return (
      <div className="container-page py-20 text-center">
        <User size={64} className="mx-auto text-zinc-200 mb-6" />
        <h1 className="font-display text-2xl font-bold">Welcome to Xylofit</h1>
        <p className="text-zinc-500 mt-2">Sign in to manage your account</p>
        <div className="flex flex-col items-center gap-3 mt-6">
          <Link href="/auth/login" className="btn-primary">Sign In</Link>
          <Link href="/auth/signup" className="btn-secondary">Create Account</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 max-w-lg mx-auto">
      {/* Avatar + name */}
      <div className="text-center py-8">
        <div className="w-20 h-20 rounded-full bg-zinc-100 border-2 border-zinc-200 mx-auto flex items-center justify-center">
          <span className="text-3xl">
            {user?.full_name ? user.full_name[0].toUpperCase() : '👤'}
          </span>
        </div>
        <h1 className="font-display text-xl font-bold mt-4">{user?.full_name || 'Xylofit Member'}</h1>
        <p className="text-sm text-zinc-500">{user?.email}</p>
      </div>

      {/* Account */}
      <div className="mt-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Account</h2>
        <MenuItem icon={User} label="Edit Profile" />
        <MenuItem icon={MapPin} label="Saved Addresses" />
        <MenuItem icon={CreditCard} label="Payment Methods" />
        <MenuItem icon={Package} label="Order History" href="/orders" />
      </div>

      {/* Preferences */}
      <div className="mt-8">
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Preferences</h2>
        <MenuItem icon={Bell} label="Notifications" />
        <MenuItem icon={HelpCircle} label="Help & Support" />
      </div>

      {/* Sign out */}
      <div className="mt-8">
        <button
          onClick={() => { logout(); router.push('/'); }}
          className="flex items-center gap-3 py-4 text-red-600 hover:bg-red-50 w-full px-2 transition-colors"
        >
          <LogOut size={18} />
          <span className="text-sm font-medium">Sign Out</span>
        </button>
      </div>

      <p className="text-xs text-zinc-400 text-center mt-12">Xylofit v1.0.0</p>
    </div>
  );
}
