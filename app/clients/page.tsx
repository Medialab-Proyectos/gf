'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { BottomNav } from '@/components/layout/bottom-nav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Mail, Phone, Car } from 'lucide-react';
import { Client, ClientWithVehicles } from '@/lib/types';
import Link from 'next/link';

export default function ClientsPage() {
  const router = useRouter();
  const { currentUser, store, currentFacility } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [clients, setClients] = useState<ClientWithVehicles[]>([]);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
      return;
    }

    let filtered = store.clients.filter(c => c.facilityId === currentFacility);

    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        c =>
          c.firstName.toLowerCase().includes(searchLower) ||
          c.lastName.toLowerCase().includes(searchLower) ||
          c.email.toLowerCase().includes(searchLower) ||
          c.phone.includes(search)
      );
    }

    const withVehicles: ClientWithVehicles[] = filtered.map(client => {
      const clientVehicles = store.vehicles.filter(v => v.clientId === client.id && v.status !== 'archived');
      return {
        ...client,
        totalVehicles: clientVehicles.length,
        inStorageCount: clientVehicles.filter(v => v.status === 'in_storage').length,
        checkedOutCount: clientVehicles.filter(v => v.status === 'checked_out').length,
      };
    });

    setClients(
      withVehicles.sort((a, b) => 
        `${a.lastName}${a.firstName}`.localeCompare(`${b.lastName}${b.firstName}`)
      )
    );
  }, [currentUser, store, currentFacility, search, statusFilter, router]);

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-30">
        <div className="px-4 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Members</h1>
            <Button size="sm" className="btn-gold">
              <Plus className="w-4 h-4 mr-1" />
              Add Member
            </Button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-10"
            />
          </div>

          {/* Filters */}
          <div className="flex gap-2">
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
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                statusFilter === 'active'
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setStatusFilter('inactive')}
              className={`px-3 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                statusFilter === 'inactive'
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Inactive
            </button>
          </div>
        </div>
      </div>

      {/* Client List */}
      <div className="p-4 space-y-3 max-w-2xl mx-auto">
        {clients.length === 0 ? (
          <div className="card-premium p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">No members found</p>
          </div>
        ) : (
          clients.map(client => (
            <Link
              key={client.id}
              href={`/clients/${client.id}`}
              className="block card-premium p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="w-12 h-12 rounded-full bg-[rgb(var(--accent))]/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg font-semibold text-[rgb(var(--accent))]">
                    {client.firstName.charAt(0)}{client.lastName.charAt(0)}
                  </span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg">
                    {client.firstName} {client.lastName}
                  </h3>
                  
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="w-3.5 h-3.5" />
                      <span className="truncate">{client.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{client.phone}</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <Car className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{client.totalVehicles}</span>
                      <span className="text-xs text-muted-foreground">vehicle{client.totalVehicles !== 1 ? 's' : ''}</span>
                    </div>
                    
                    {client.status === 'active' ? (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-success/10 text-success">
                        Active
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-muted text-muted-foreground">
                        Inactive
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      <BottomNav />
    </div>
  );
}
