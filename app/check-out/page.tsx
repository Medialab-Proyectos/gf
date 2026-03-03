'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Search, LogOut, AlertCircle } from 'lucide-react';
import { Vehicle } from '@/lib/types';
import Link from 'next/link';

export default function CheckOutSelectPage() {
  const router = useRouter();
  const { currentUser, store, currentFacility } = useApp();
  const [search, setSearch] = useState('');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
      return;
    }

    // Only show vehicles that are in_storage and can be checked out
    let filtered = store.vehicles.filter(
      v => v.facilityId === currentFacility && v.status === 'in_storage'
    );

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
      `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`)
    ));
  }, [currentUser, store, currentFacility, search, router]);

  if (!currentUser) {
    return null;
  }

  const getClient = (clientId: string) => {
    return store.clients.find(c => c.id === clientId);
  };

  const canCheckOut = (vehicle: Vehicle) => {
    return vehicle.registrationCompleted && vehicle.status === 'in_storage';
  };

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* Header */}
      <div className="bg-[hsl(var(--surface-dark))] text-white sticky top-0 z-30">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/dashboard')}
              className="text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold">Check-out Vehicle</h1>
              <p className="text-sm text-white/70">Select a vehicle to check out</p>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
            <Input
              type="text"
              placeholder="Search by plate, make, model, or VIN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/50"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {vehicles.length === 0 ? (
          <div className="card-premium p-8 text-center">
            <AlertCircle className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
            <h3 className="font-semibold mb-1">No Vehicles to Check Out</h3>
            <p className="text-sm text-muted-foreground">
              {search
                ? 'No vehicles match your search'
                : 'All vehicles are currently checked out or archived'}
            </p>
          </div>
        ) : (
          <>
            <div className="px-1 py-2">
              <p className="text-sm text-muted-foreground">
                {vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''} available for check-out
              </p>
            </div>

            {vehicles.map((vehicle) => {
              const client = getClient(vehicle.clientId);
              const checkOutAllowed = canCheckOut(vehicle);

              return (
                <div key={vehicle.id} className="card-premium p-4">
                  <div className="flex gap-4">
                    {/* Vehicle Image */}
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      {vehicle.initialDocumentation?.rearExterior?.[0] ? (
                        <img
                          src={vehicle.initialDocumentation.rearExterior[0]}
                          alt={`${vehicle.make} ${vehicle.model}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                          No image
                        </div>
                      )}
                    </div>

                    {/* Vehicle Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-1">
                        {vehicle.make}
                      </p>
                      <h3 className="font-bold text-base mb-2">
                        {vehicle.model} {vehicle.year}
                      </h3>
                      
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span>Plate: {vehicle.licensePlate}</span>
                        <span>Color: {vehicle.color}</span>
                      </div>
                      
                      {client && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Owner: {client.firstName} {client.lastName}
                        </p>
                      )}

                      {!checkOutAllowed && (
                        <div className="mt-2 flex items-start gap-2 p-2 bg-destructive/10 rounded text-xs text-destructive">
                          <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                          <span>Registration incomplete. Complete required steps to check out.</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="mt-4">
                    {checkOutAllowed ? (
                      <Link href={`/vehicles/check-out/${vehicle.id}`} className="block">
                        <Button className="w-full btn-dark h-11">
                          <LogOut className="w-4 h-4 mr-2" />
                          Check Out This Vehicle
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/vehicles/${vehicle.id}`} className="block">
                        <Button variant="outline" className="w-full h-11">
                          Complete Registration First
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
