'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { BottomNav } from '@/components/layout/bottom-nav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Filter, LogIn, LogOut, Archive, AlertCircle } from 'lucide-react';
import { Vehicle } from '@/lib/types';
import Link from 'next/link';
import Image from 'next/image';

export default function VehiclesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser, store, currentFacility } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'in_storage' | 'checked_out' | 'archived'>('all');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
      return;
    }

    let filtered = store.vehicles.filter(v => v.facilityId === currentFacility);

    if (statusFilter !== 'all') {
      filtered = filtered.filter(v => v.status === statusFilter);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        v =>
          v.licensePlate.toLowerCase().includes(searchLower) ||
          v.make.toLowerCase().includes(searchLower) ||
          v.model.toLowerCase().includes(searchLower) ||
          v.vin.toLowerCase().includes(searchLower)
      );
    }

    setVehicles(filtered.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ));
  }, [currentUser, store, currentFacility, search, statusFilter, router]);

  if (!currentUser) {
    return null;
  }

  const getStatusBadge = (status: Vehicle['status']) => {
    switch (status) {
      case 'in_storage':
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-success/10 text-success">In Storage</span>;
      case 'checked_out':
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary">Checked Out</span>;
      case 'archived':
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-muted text-muted-foreground">Archived</span>;
    }
  };

  const getClient = (clientId: string) => {
    return store.clients.find(c => c.id === clientId);
  };

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-30">
        <div className="px-4 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Vehicles</h1>
            <Link href="/vehicles/register">
              <Button size="sm" className="btn-gold">
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </Link>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by plate, make, model, VIN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10"
            />
          </div>

          {/* Filters */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                statusFilter === 'all'
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('in_storage')}
              className={`px-3 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                statusFilter === 'in_storage'
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              In Storage
            </button>
            <button
              onClick={() => setStatusFilter('checked_out')}
              className={`px-3 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                statusFilter === 'checked_out'
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Checked Out
            </button>
            <button
              onClick={() => setStatusFilter('archived')}
              className={`px-3 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                statusFilter === 'archived'
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Archived
            </button>
          </div>
        </div>
      </div>

      {/* Vehicle List */}
      <div className="p-4 space-y-3 max-w-2xl mx-auto">
        {vehicles.length === 0 ? (
          <div className="card-premium p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">No vehicles found</p>
            <Link href="/vehicles/register">
              <Button className="mt-4 btn-dark">
                <Plus className="w-4 h-4 mr-2" />
                Add Vehicle
              </Button>
            </Link>
          </div>
        ) : (
          vehicles.map(vehicle => {
            const client = getClient(vehicle.clientId);
            const damages = store.damages.filter(d => d.vehicleId === vehicle.id && d.status === 'open');
            
            return (
              <Link
                key={vehicle.id}
                href={`/vehicles/${vehicle.id}`}
                className="block card-premium overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Vehicle Image */}
                <div className="relative w-full aspect-[16/9] bg-muted">
                  {vehicle.initialDocumentation.frontExterior[0] ? (
                    <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                      <span className="text-4xl font-bold text-gray-400">
                        {vehicle.make.charAt(0)}
                      </span>
                    </div>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                      <span className="text-4xl font-bold text-gray-400">
                        {vehicle.make.charAt(0)}
                      </span>
                    </div>
                  )}
                  
                  {!vehicle.registrationCompleted && (
                    <div className="absolute top-2 right-2 bg-destructive text-destructive-foreground px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Incomplete
                    </div>
                  )}
                </div>

                {/* Vehicle Info */}
                <div className="p-4 space-y-3">
                  {/* Make (small gold uppercase) */}
                  <p className="text-xs font-medium uppercase tracking-wide text-[rgb(var(--accent))]">
                    {vehicle.make}
                  </p>

                  {/* Model + Year (title) */}
                  <h3 className="text-lg font-semibold -mt-1">
                    {vehicle.model} {vehicle.year}
                  </h3>

                  {/* Divider */}
                  <div className="border-t border-border" />

                  {/* Metadata Row */}
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <span className="font-medium text-foreground">{vehicle.licensePlate}</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <span>{vehicle.color}</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <span>{damages.length} damage{damages.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center justify-between pt-2">
                    {getStatusBadge(vehicle.status)}
                    <span className="text-xs text-muted-foreground">
                      {client?.firstName} {client?.lastName}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>

      <BottomNav />
    </div>
  );
}
