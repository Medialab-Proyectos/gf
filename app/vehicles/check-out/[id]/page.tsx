'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Check, AlertCircle } from 'lucide-react';
import { Vehicle } from '@/lib/types';

export default function CheckOutPage() {
  const router = useRouter();
  const params = useParams();
  const { store, currentUser, refreshStore, showToast } = useApp();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const vehicleData = store.vehicles.find(v => v.id === params.id);
    setVehicle(vehicleData || null);
  }, [params.id, store.vehicles]);

  const handleComplete = async () => {
    if (!vehicle || !currentUser) return;
    
    setLoading(true);
    
    try {
      // Update vehicle status
      const updatedVehicles = store.vehicles.map(v => 
        v.id === vehicle.id 
          ? { ...v, status: 'checked_out' as const }
          : v
      );

      // Create vehicle event
      const newEvent = {
        event_id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        event_type: 'departure_after_use' as const,
        vehicle_id: vehicle.id,
        facility_id: vehicle.facilityId,
        staff_user_id: currentUser.id,
        timestamp: new Date().toISOString(),
        damagesCaptured: [],
        notes: '',
      };

      // Save to store
      const { saveStore } = await import('@/lib/store/data-store');
      saveStore({
        vehicles: updatedVehicles,
        vehicleEvents: [...store.vehicleEvents, newEvent],
      });

      refreshStore();
      showToast('Vehicle checked out successfully', 'success');
      
      router.push(`/vehicles/${vehicle.id}`);
    } catch (error) {
      console.error('[v0] Check-out error:', error);
      showToast('Failed to check out vehicle', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!vehicle) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Vehicle not found</p>
      </div>
    );
  }

  const canCheckOut = vehicle.registrationCompleted && vehicle.status === 'in_storage';

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="bg-[rgb(var(--surface-dark))] text-white p-4 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-semibold">Check-Out Vehicle</h1>
            <p className="text-sm text-white/70">{vehicle.make} {vehicle.model}</p>
          </div>
        </div>
      </header>

      <div className="p-4 space-y-4">
        <div className={`card-premium p-6 space-y-4 ${!canCheckOut ? 'border-destructive' : 'border-success'}`}>
          <div className="flex items-start gap-3">
            {canCheckOut ? (
              <Check className="w-6 h-6 text-success flex-shrink-0 mt-1" />
            ) : (
              <AlertCircle className="w-6 h-6 text-destructive flex-shrink-0 mt-1" />
            )}
            <div className="flex-1">
              <h3 className="font-semibold mb-2">
                {canCheckOut ? 'Ready for Check-Out' : 'Cannot Check Out'}
              </h3>
              
              {!vehicle.registrationCompleted && (
                <p className="text-sm text-destructive mb-3">
                  Registration incomplete — complete required steps to proceed.
                </p>
              )}
              
              {vehicle.status === 'checked_out' && (
                <p className="text-sm text-destructive mb-3">
                  Vehicle is already checked out. Please check in first.
                </p>
              )}
              
              {vehicle.status === 'archived' && (
                <p className="text-sm text-destructive mb-3">
                  Vehicle is archived. Please unarchive first.
                </p>
              )}

              {canCheckOut && (
                <p className="text-sm text-muted-foreground">
                  The vehicle will be marked as checked out and removed from storage inventory.
                </p>
              )}
            </div>
          </div>

          {canCheckOut ? (
            <Button 
              onClick={handleComplete}
              disabled={loading}
              className="w-full btn-dark"
            >
              {loading ? 'Processing...' : 'Complete Check-Out'}
            </Button>
          ) : (
            <Button 
              onClick={() => router.push(`/vehicles/${vehicle.id}`)}
              variant="outline"
              className="w-full"
            >
              Go to Vehicle Details
            </Button>
          )}
        </div>

        {canCheckOut && (
          <div className="card-premium p-4 space-y-3">
            <h3 className="font-medium text-sm">Vehicle Information</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">License Plate</p>
                <p className="font-medium">{vehicle.licensePlate}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Color</p>
                <p className="font-medium">{vehicle.color}</p>
              </div>
              <div>
                <p className="text-muted-foreground">VIN</p>
                <p className="font-medium font-mono text-xs">{vehicle.VIN}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Odometer</p>
                <p className="font-medium">{vehicle.odometer?.toLocaleString()} mi</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
