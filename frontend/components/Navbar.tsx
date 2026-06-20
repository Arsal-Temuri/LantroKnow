'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Badge } from './Badge';

export function Navbar() {
  const { user } = useAuth();

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="text-2xl font-bold text-[#39B1D1]">🧠</div>
            <span className="text-xl font-bold text-gray-900">LantroKnow</span>
          </Link>

          <div className="flex items-center gap-6">
            <Link href="/" className="text-gray-700 hover:text-[#39B1D1] font-medium transition">
              Home
            </Link>
            <Link href="/questions" className="text-gray-700 hover:text-[#39B1D1] font-medium transition">
              Questions
            </Link>
            <Link href="/ask" className="text-gray-700 hover:text-[#39B1D1] font-medium transition">
              Ask
            </Link>
            {user?.role === 'ADMIN' && (
              <Link href="/admin" className="text-gray-700 hover:text-[#39B1D1] font-medium transition">
                Admin
              </Link>
            )}
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500">{user.department}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#39B1D1] to-blue-600 flex items-center justify-center text-white font-bold">
                {user.name.charAt(0)}
              </div>
              <Badge variant="primary">{user.reputation} rep</Badge>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
