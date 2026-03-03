'use client';

import { useState, useMemo } from 'react';
import { useApp } from '@/lib/context/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, Check } from 'lucide-react';
import BottomNav from '@/components/layout/bottom-nav';

export default function DamagesPage() {
  const { state, dispatch } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'fixed'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'yesterday' | 'week' | 'month'>('all');

  const filteredDamages = useMemo(() => {
    let filtered = state.damages;

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(d => d.status === statusFilter);
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      
      if (dateFilter === 'yesterday') {
        filterDate.setDate(now.getDate() - 1);
      } else if (dateFilter === 'week') {
        filterDate.setDate(now.getDate() - 7);
      } else if (dateFilter === 'month') {
        filterDate.setMonth(now.getMonth() - 1);
      }

      filtered = filtered.filter(d => new Date(d.createdAt) >= filterDate);
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(d => {
        const vehicle = state.vehicles.find(v => v.id === d.vehicleId);
        const client = vehicle ? state.clients.find(c => c.id === vehicle.clientId) : null;
        
        return (
          vehicle?.licensePlate.toLowerCase().includes(query) ||
          vehicle?.make.toLowerCase().includes(query) ||
          vehicle?.model.toLowerCase().includes(query) ||
          client?.firstName.toLowerCase().includes(query) ||
          client?.lastName.toLowerCase().includes(query) ||
          d.carPart.toLowerCase().includes(query)
        );
      });
    }

    return filtered.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [state.damages, state.vehicles, state.clients, statusFilter, dateFilter, searchQuery]);

  const handleMarkFixed = (damageId: string) => {
    const damage = state.damages.find(d => d.id === damageId);
    if (damage) {
      dispatch({
        type: 'UPDATE_DAMAGE',
        payload: {
          ...damage,
          status: 'fixed',
          fixedAt: new Date().toISOString(),
        },
      });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-[rgb(var(--surface-dark))] text-white p-4 sticky top-0 z-10">
        <h1 className="text-xl font-semibold">Damages</h1>
        <p className="text-sm text-white/70 mt-1">Track and manage vehicle damages</p>
      </header>

      <div className="p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search by plate, vehicle, or client..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('all')}
            className={statusFilter === 'all' ? 'btn-gold' : ''}
          >
            All
          </Button>
          <Button
            variant={statusFilter === 'open' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('open')}
            className={statusFilter === 'open' ? 'btn-gold' : ''}
          >
            Open
          </Button>
          <Button
            variant={statusFilter === 'fixed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('fixed')}
            className={statusFilter === 'fixed' ? 'btn-gold' : ''}
          >
            Fixed
          </Button>
          <div className="w-px bg-border" />
          <Button
            variant={dateFilter === 'yesterday' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setDateFilter('yesterday')}
            className={dateFilter === 'yesterday' ? 'btn-gold' : ''}
          >
            Yesterday
          </Button>
          <Button
            variant={dateFilter === 'week' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setDateFilter('week')}
            className={dateFilter === 'week' ? 'btn-gold' : ''}
          >
            Last Week
          </Button>
          <Button
            variant={dateFilter === 'month' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setDateFilter('month')}
            className={dateFilter === 'month' ? 'btn-gold' : ''}
          >
            Last Month
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="card-premium p-4 text-center">
            <p className="text-2xl font-bold">{state.damages.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Total</p>
          </div>
          <div className="card-premium p-4 text-center">
            <p className="text-2xl font-bold text-destructive">
              {state.damages.filter(d => d.status === 'open').length}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Open</p>
          </div>
          <div className="card-premium p-4 text-center">
            <p className="text-2xl font-bold text-success">
              {state.damages.filter(d => d.status === 'fixed').length}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Fixed</p>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-3">
          {filteredDamages.length === 0 ? (
            <div className="card-premium p-12 text-center">
              <Filter className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="font-semibold mb-2">No damages found</h3>
              <p className="text-sm text-muted-foreground">
                Try adjusting your filters
              </p>
            </div>
          ) : (
            filteredDamages.map(damage => {
              const vehicle = state.vehicles.find(v => v.id === damage.vehicleId);
              const client = vehicle ? state.clients.find(c => c.id === vehicle.clientId) : null;

              return (
                <div key={damage.id} className="card-premium p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">
                          {vehicle?.make} {vehicle?.model}
                        </h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          damage.status === 'open' 
                            ? 'bg-destructive/10 text-destructive' 
                            : 'bg-success/10 text-success'
                        }`}>
                          {damage.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {client?.firstName} {client?.lastName} • {vehicle?.licensePlate}
                      </p>
                      <p className="text-sm mt-2">
                        <span className="font-medium">{damage.carPart.replace(/_/g, ' ')}</span>
                        <span className="text-muted-foreground"> • </span>
                        <span className={`${
                          damage.severity === 'high' ? 'text-destructive' :
                          damage.severity === 'medium' ? 'text-yellow-600' :
                          'text-muted-foreground'
                        }`}>
                          {damage.severity} severity
                        </span>
                      </p>
                    </div>
                  </div>

                  {damage.photos && damage.photos.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto">
                      {damage.photos.map((photo, index) => (
                        <img
                          key={index}
                          src={photo}
                          alt=""
                          className="w-20 h-20 object-cover rounded"
                        />
                      ))}
                    </div>
                  )}

                  {damage.notes && (
                    <p className="text-sm text-muted-foreground">{damage.notes}</p>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground">
                      {new Date(damage.createdAt).toLocaleDateString()}
                    </p>
                    {damage.status === 'open' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMarkFixed(damage.id)}
                        className="h-8"
                      >
                        <Check className="w-4 h-4 mr-1" />
                        Mark Fixed
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
