'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Car, Users, Bell, MoreHorizontal } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: Home },
  { href: '/vehicles', label: 'Vehicles', icon: Car },
  { href: '/clients', label: 'Members', icon: Users },
  { href: '/notifications', label: 'Alerts', icon: Bell },
  { href: '/more', label: 'More', icon: MoreHorizontal },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[hsl(var(--surface-dark))] border-t border-white/5 backdrop-blur-lg">
      <div className="flex items-center justify-around h-16 max-w-2xl mx-auto px-2">
        {navItems.map((item) => {
          const isActive = pathname?.startsWith(item.href);
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center flex-1 h-full group transition-all duration-200 ease-out active:scale-95"
            >
              {/* Ícono con círculo dorado cuando activo */}
              <div
                className={`flex items-center justify-center w-11 h-11 rounded-full transition-all duration-200 ease-out ${
                  isActive 
                    ? 'bg-gold shadow-lg shadow-accent/20' 
                    : 'bg-transparent group-hover:bg-white/5'
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-all duration-200 ${
                    isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'
                  }`}
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              
              {/* Label con transición suave */}
              <span
                className={`text-[10px] mt-1 font-medium transition-all duration-200 ${
                  isActive ? 'text-gold' : 'text-gray-600 group-hover:text-gray-400'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

// Named export for compatibility
export { BottomNav };
