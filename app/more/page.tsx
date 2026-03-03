'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { BottomNav } from '@/components/layout/bottom-nav';
import { Button } from '@/components/ui/button';
import { 
  User, 
  Building2, 
  Users, 
  Settings, 
  LogOut, 
  Shield,
  RefreshCw,
  Wrench
} from 'lucide-react';
import Link from 'next/link';
import { resetStore } from '@/lib/store/data-store';

export default function MorePage() {
  const router = useRouter();
  const { currentUser, logout, store, refreshStore, showToast } = useApp();

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    }
  }, [currentUser, router]);

  if (!currentUser) {
    return null;
  }

  const facility = store.facilities.find(f => f.id === currentUser.facilityId);
  const isSuperUser = currentUser.role === 'super_user';

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handleResetData = () => {
    if (confirm('Are you sure you want to reset all data? This will reload seed data.')) {
      resetStore();
      refreshStore();
      showToast('Data reset successfully', 'success');
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="px-4 py-4">
          <h1 className="text-2xl font-bold">More</h1>
        </div>
      </div>

      <div className="p-4 space-y-6 max-w-2xl mx-auto">
        {/* User Profile */}
        <div className="card-premium p-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[rgb(var(--accent))] flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold">
                {currentUser.firstName} {currentUser.lastName}
              </h2>
              <p className="text-sm text-muted-foreground">{currentUser.email}</p>
              <div className="flex items-center gap-2 mt-1">
                {isSuperUser && (
                  <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-[rgb(var(--accent))]/10 text-[rgb(var(--accent))]">
                    Super User
                  </span>
                )}
                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-success/10 text-success">
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Facility Info */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Facility
          </h3>
          <div className="card-premium p-4">
            <div className="flex items-center gap-3">
              <Building2 className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium">{facility?.name}</p>
                <p className="text-sm text-muted-foreground">{facility?.address}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Settings
          </h3>
          
          <div className="card-premium divide-y divide-border">
            <Link href="/more/profile" className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors">
              <User className="w-5 h-5 text-muted-foreground" />
              <span className="flex-1 font-medium">My Profile</span>
            </Link>

            {isSuperUser && (
              <>
                <Link href="/more/admin" className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors">
                  <Shield className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="font-medium">Admin Console</p>
                    <p className="text-xs text-muted-foreground">Support only (read-only)</p>
                  </div>
                </Link>

                <button
                  onClick={handleResetData}
                  className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors w-full text-left"
                >
                  <RefreshCw className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="font-medium">Reset Demo Data</p>
                    <p className="text-xs text-muted-foreground">Reload seed data</p>
                  </div>
                </button>
              </>
            )}

            <Link href="/more/settings" className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors">
              <Settings className="w-5 h-5 text-muted-foreground" />
              <span className="flex-1 font-medium">App Settings</span>
            </Link>
          </div>
        </div>

        {/* Debug Panel (Super User Only) */}
        {isSuperUser && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Developer Tools
            </h3>
            <Link href="/more/debug">
              <div className="card-premium p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3">
                  <Wrench className="w-5 h-5 text-[rgb(var(--accent))]" />
                  <div>
                    <p className="font-medium">Debug Panel</p>
                    <p className="text-xs text-muted-foreground">Testing & simulation tools</p>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        )}

        {/* Logout */}
        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full h-12 text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Sign Out
        </Button>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground pt-4">
          <p>GarageFolio Enterprise v1.0.0</p>
          <p className="mt-1">© 2024 All rights reserved</p>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
