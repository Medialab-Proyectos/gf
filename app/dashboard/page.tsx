'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { BottomNav } from '@/components/layout/bottom-nav';
import { Button } from '@/components/ui/button';
import { Plus, TrendingUp, Package, LogIn, LogOut, Grid3x3 } from 'lucide-react';
import { DashboardKPIs } from '@/lib/types';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { currentUser, store, currentFacility } = useApp();
  const [kpis, setKpis] = useState<DashboardKPIs | null>(null);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
      return;
    }

    // Calculate KPIs
    const facility = store.facilities.find(f => f.id === currentFacility);
    const facilityVehicles = store.vehicles.filter(
      v => v.facilityId === currentFacility && v.status !== 'archived'
    );
    
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    const checkIns24h = store.vehicleEvents.filter(
      e => e.facilityId === currentFacility && 
           e.eventType === 'arrival_after_use' &&
           new Date(e.timestamp) > yesterday
    ).length;
    
    const checkOuts24h = store.vehicleEvents.filter(
      e => e.facilityId === currentFacility && 
           e.eventType === 'departure_after_use' &&
           new Date(e.timestamp) > yesterday
    ).length;

    const occupancy = facilityVehicles.filter(v => v.status === 'in_storage').length;
    const capacity = facility ? facility.capacity.floorSpaces + (facility.capacity.liftSpaces * 2) : 0;

    setKpis({
      totalInventory: facilityVehicles.length,
      totalOccupancy: occupancy,
      checkIns24h,
      checkOuts24h,
      availableSpace: capacity - occupancy,
      facilityCapacity: capacity,
    });
  }, [currentUser, store, currentFacility, router]);

  if (!currentUser || !kpis) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const facility = store.facilities.find(f => f.id === currentFacility);
  const recentEvents = store.vehicleEvents
    .filter(e => e.facilityId === currentFacility)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 10);

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-30">
        <div className="px-4 py-4">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {facility?.name} • {currentUser.firstName} {currentUser.lastName}
          </p>
        </div>
      </div>

      <div className="p-4 space-y-6 max-w-2xl mx-auto">
        {/* KPIs Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="card-premium p-4 space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Package className="w-4 h-4" />
              <span className="text-xs font-medium uppercase tracking-wide">Total Inventory</span>
            </div>
            <p className="text-3xl font-bold">{kpis.totalInventory}</p>
            <p className="text-xs text-muted-foreground">Registered & active</p>
          </div>

          <div className="card-premium p-4 space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Grid3x3 className="w-4 h-4" />
              <span className="text-xs font-medium uppercase tracking-wide">Occupancy</span>
            </div>
            <p className="text-3xl font-bold">{kpis.totalOccupancy}</p>
            <p className="text-xs text-muted-foreground">In storage now</p>
          </div>

          <div className="card-premium p-4 space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <LogIn className="w-4 h-4" />
              <span className="text-xs font-medium uppercase tracking-wide">Check-ins</span>
            </div>
            <p className="text-3xl font-bold">{kpis.checkIns24h}</p>
            <p className="text-xs text-muted-foreground">Last 24 hours</p>
          </div>

          <div className="card-premium p-4 space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <LogOut className="w-4 h-4" />
              <span className="text-xs font-medium uppercase tracking-wide">Check-outs</span>
            </div>
            <p className="text-3xl font-bold">{kpis.checkOuts24h}</p>
            <p className="text-xs text-muted-foreground">Last 24 hours</p>
          </div>
        </div>

        <div className="card-premium p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs font-medium uppercase tracking-wide">Available Space</span>
          </div>
          <p className="text-4xl font-bold">{kpis.availableSpace}</p>
          <p className="text-sm text-muted-foreground mt-1">
            of {kpis.facilityCapacity} total spaces
          </p>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Quick Actions
          </h3>
          
          <div className="space-y-3">
            <Link href="/vehicles/register" className="block">
              <Button className="w-full h-14 btn-dark justify-start text-left text-base font-medium">
                <Plus className="w-5 h-5 mr-3" />
                New Vehicle Registration
              </Button>
            </Link>

            <div className="grid grid-cols-2 gap-3">
              <Link href="/check-in" className="block">
                <Button variant="outline" className="w-full h-14 text-base font-medium border-2 hover:bg-accent/5 hover:border-accent">
                  <LogIn className="w-5 h-5 mr-2" />
                  Check-in
                </Button>
              </Link>
              <Link href="/check-out" className="block">
                <Button variant="outline" className="w-full h-14 text-base font-medium border-2 hover:bg-accent/5 hover:border-accent">
                  <LogOut className="w-5 h-5 mr-2" />
                  Check-out
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Recent Activity
          </h3>
          
          <div className="card-premium divide-y divide-border">
            {recentEvents.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <p className="text-sm">No recent activity</p>
              </div>
            ) : (
              recentEvents.map(event => {
                const vehicle = store.vehicles.find(v => v.id === event.vehicleId);
                const staff = store.staffUsers.find(s => s.id === event.staffUserId);
                
                return (
                  <div key={event.id} className="p-4 flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      event.eventType === 'arrival_after_use' 
                        ? 'bg-success/10 text-success' 
                        : 'bg-primary/10 text-primary'
                    }`}>
                      {event.eventType === 'arrival_after_use' ? (
                        <LogIn className="w-5 h-5" />
                      ) : (
                        <LogOut className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {vehicle?.make} {vehicle?.model}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {event.eventType === 'arrival_after_use' ? 'Checked in' : 'Checked out'} by {staff?.firstName}
                      </p>
                    </div>
                    <div className="text-xs text-muted-foreground text-right">
                      {new Date(event.timestamp).toLocaleDateString()}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
