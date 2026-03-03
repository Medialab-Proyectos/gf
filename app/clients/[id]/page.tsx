'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Mail, Phone, MapPin, Calendar, DollarSign, Car } from 'lucide-react';
import { Client, Vehicle } from '@/lib/types';
import Link from 'next/link';

export default function ClientDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { currentUser, store } = useApp();
  const [client, setClient] = useState<Client | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
      return;
    }

    const found = store.clients.find(c => c.id === params.id);
    if (found) {
      setClient(found);
      const clientVehicles = store.vehicles.filter(v => v.clientId === found.id && v.status !== 'archived');
      setVehicles(clientVehicles);
    }
  }, [currentUser, store, params.id, router]);

  if (!currentUser || !client) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const inStorageCount = vehicles.filter(v => v.status === 'in_storage').length;
  const checkedOutCount = vehicles.filter(v => v.status === 'checked_out').length;

  const activityLogs = store.activityLogs
    .filter(log => 
      log.entityType === 'client' && log.entityId === client.id ||
      vehicles.some(v => v.id === log.entityId)
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 20);

  return (
    <div className="min-h-screen pb-8 bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-30">
        <div className="px-4 py-4 flex items-center gap-4">
          <button onClick={() => router.back()}>
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold">
              {client.firstName} {client.lastName}
            </h1>
            <p className="text-xs text-muted-foreground">Member Details</p>
          </div>
          <Button size="sm" variant="outline">Edit</Button>
        </div>
      </div>

      <div className="p-4 space-y-6 max-w-2xl mx-auto">
        {/* Profile Card */}
        <div className="card-premium p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-[rgb(var(--accent))]/10 flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-semibold text-[rgb(var(--accent))]">
                {client.firstName.charAt(0)}{client.lastName.charAt(0)}
              </span>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold">
                {client.firstName} {client.lastName}
              </h2>
              <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full mt-2 ${
                client.status === 'active' 
                  ? 'bg-success/10 text-success' 
                  : 'bg-muted text-muted-foreground'
              }`}>
                {client.status === 'active' ? 'Active Member' : 'Inactive'}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <span>{client.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-muted-foreground" />
              <span>{client.phone}</span>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
              <span>{client.billingAddress}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span>Member since {new Date(client.memberSince).toLocaleDateString()}</span>
            </div>
            {client.monthlyRate && (
              <div className="flex items-center gap-3 text-sm">
                <DollarSign className="w-4 h-4 text-muted-foreground" />
                <span>${client.monthlyRate}/month</span>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="card-premium p-4 text-center">
            <p className="text-2xl font-bold">{vehicles.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Total Vehicles</p>
          </div>
          <div className="card-premium p-4 text-center">
            <p className="text-2xl font-bold text-success">{inStorageCount}</p>
            <p className="text-xs text-muted-foreground mt-1">In Storage</p>
          </div>
          <div className="card-premium p-4 text-center">
            <p className="text-2xl font-bold text-primary">{checkedOutCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Checked Out</p>
          </div>
        </div>

        {/* Vehicles */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Vehicles ({vehicles.length})
            </h3>
          </div>

          {vehicles.length === 0 ? (
            <div className="card-premium p-8 text-center">
              <Car className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No vehicles registered</p>
            </div>
          ) : (
            <div className="space-y-2">
              {vehicles.map(vehicle => (
                <Link
                  key={vehicle.id}
                  href={`/vehicles/${vehicle.id}`}
                  className="block card-premium p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-xs uppercase tracking-wide text-[rgb(var(--accent))] mb-1">
                        {vehicle.make}
                      </p>
                      <p className="font-semibold">
                        {vehicle.model} {vehicle.year}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {vehicle.licensePlate} • {vehicle.color}
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      vehicle.status === 'in_storage'
                        ? 'bg-success/10 text-success'
                        : 'bg-primary/10 text-primary'
                    }`}>
                      {vehicle.status === 'in_storage' ? 'In Storage' : 'Checked Out'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Activity Log */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Activity Log
          </h3>
          
          <div className="card-premium divide-y divide-border">
            {activityLogs.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <p className="text-sm">No activity yet</p>
              </div>
            ) : (
              activityLogs.map(log => (
                <div key={log.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{log.action}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        by {log.actorName}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
