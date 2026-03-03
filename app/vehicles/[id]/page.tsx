'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  LogIn, 
  LogOut, 
  Archive, 
  AlertCircle, 
  Calendar,
  Gauge,
  FileText,
  Camera,
  AlertTriangle
} from 'lucide-react';
import { Vehicle, VehicleEvent } from '@/lib/types';
import { saveStore } from '@/lib/store/data-store';
import Link from 'next/link';

export default function VehicleDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { currentUser, store, showToast, addActivityLog, refreshStore } = useApp();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showCheckOutModal, setShowCheckOutModal] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
      return;
    }

    const found = store.vehicles.find(v => v.id === params.id);
    if (found) {
      setVehicle(found);
    }
  }, [currentUser, store, params.id, router]);

  if (!currentUser || !vehicle) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const client = store.clients.find(c => c.id === vehicle.clientId);
  const damages = store.damages.filter(d => d.vehicleId === vehicle.id);
  const openDamages = damages.filter(d => d.status === 'open');
  const events = store.vehicleEvents
    .filter(e => e.vehicleId === vehicle.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const canCheckIn = vehicle.status === 'checked_out' && vehicle.registrationCompleted;
  const canCheckOut = vehicle.status === 'in_storage' && vehicle.registrationCompleted;

  const handleCheckIn = () => {
    if (!vehicle.registrationCompleted) {
      showToast('Registration incomplete — complete required steps to proceed.', 'error');
      return;
    }

    if (vehicle.status !== 'checked_out') {
      showToast('Vehicle is already in storage', 'info');
      return;
    }

    // Create check-in event
    const newEvent: VehicleEvent = {
      id: `event_${Date.now()}`,
      eventType: 'arrival_after_use',
      vehicleId: vehicle.id,
      facilityId: vehicle.facilityId,
      staffUserId: currentUser.id,
      timestamp: new Date().toISOString(),
      damagesCaptured: [],
      notes: '',
    };

    const updatedVehicle = {
      ...vehicle,
      status: 'in_storage' as const,
      statusUpdatedAt: new Date().toISOString(),
    };

    const updatedStore = {
      ...store,
      vehicles: store.vehicles.map(v => v.id === vehicle.id ? updatedVehicle : v),
      vehicleEvents: [newEvent, ...store.vehicleEvents],
    };

    saveStore(updatedStore);
    
    addActivityLog({
      entityType: 'vehicle',
      entityId: vehicle.id,
      action: 'Vehicle checked in',
      actorId: currentUser.id,
      actorName: `${currentUser.firstName} ${currentUser.lastName}`,
    });

    refreshStore();
    showToast('Vehicle checked in successfully', 'success');
    setShowCheckInModal(false);
  };

  const handleCheckOut = () => {
    if (!vehicle.registrationCompleted) {
      showToast('Registration incomplete — complete required steps to proceed.', 'error');
      return;
    }

    if (vehicle.status !== 'in_storage') {
      showToast('Vehicle is already checked out', 'info');
      return;
    }

    // Create check-out event
    const newEvent: VehicleEvent = {
      id: `event_${Date.now()}`,
      eventType: 'departure_after_use',
      vehicleId: vehicle.id,
      facilityId: vehicle.facilityId,
      staffUserId: currentUser.id,
      timestamp: new Date().toISOString(),
      damagesCaptured: [],
      notes: '',
    };

    const updatedVehicle = {
      ...vehicle,
      status: 'checked_out' as const,
      statusUpdatedAt: new Date().toISOString(),
    };

    const updatedStore = {
      ...store,
      vehicles: store.vehicles.map(v => v.id === vehicle.id ? updatedVehicle : v),
      vehicleEvents: [newEvent, ...store.vehicleEvents],
    };

    saveStore(updatedStore);
    
    addActivityLog({
      entityType: 'vehicle',
      entityId: vehicle.id,
      action: 'Vehicle checked out',
      actorId: currentUser.id,
      actorName: `${currentUser.firstName} ${currentUser.lastName}`,
    });

    refreshStore();
    showToast('Vehicle checked out successfully', 'success');
    setShowCheckOutModal(false);
  };

  const getStatusBadge = () => {
    switch (vehicle.status) {
      case 'in_storage':
        return <span className="px-3 py-1 text-sm font-medium rounded-full bg-success/10 text-success">In Storage</span>;
      case 'checked_out':
        return <span className="px-3 py-1 text-sm font-medium rounded-full bg-primary/10 text-primary">Checked Out</span>;
      case 'archived':
        return <span className="px-3 py-1 text-sm font-medium rounded-full bg-muted text-muted-foreground">Archived</span>;
    }
  };

  return (
    <div className="min-h-screen pb-8 bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-30">
        <div className="px-4 py-4 flex items-center gap-4">
          <button onClick={() => router.back()}>
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <p className="text-xs uppercase tracking-wide text-[rgb(var(--accent))]">{vehicle.make}</p>
            <h1 className="text-lg font-semibold">
              {vehicle.model} {vehicle.year}
            </h1>
          </div>
          {getStatusBadge()}
        </div>
      </div>

      {/* Vehicle Image */}
      <div className="relative w-full aspect-[16/9] bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
        <span className="text-6xl font-bold text-gray-400">{vehicle.make.charAt(0)}</span>
      </div>

      <div className="p-4 space-y-6 max-w-2xl mx-auto">
        {/* Registration Incomplete Warning */}
        {!vehicle.registrationCompleted && (
          <div className="card-premium p-4 bg-destructive/10 border-destructive/20">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-destructive">Registration Incomplete</p>
                <p className="text-sm text-destructive/80 mt-1">
                  Complete required steps to enable check-in/check-out
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={() => setShowCheckInModal(true)}
            disabled={!canCheckIn}
            className="h-12"
            variant={canCheckIn ? 'default' : 'outline'}
          >
            <LogIn className="w-4 h-4 mr-2" />
            Check-in
          </Button>
          <Button
            onClick={() => setShowCheckOutModal(true)}
            disabled={!canCheckOut}
            className="h-12"
            variant={canCheckOut ? 'default' : 'outline'}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Check-out
          </Button>
        </div>

        {/* Vehicle Info */}
        <div className="card-premium p-4 space-y-4">
          <h3 className="font-semibold">Vehicle Information</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">License Plate</p>
              <p className="font-medium">{vehicle.licensePlate}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Color</p>
              <p className="font-medium">{vehicle.color}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">VIN</p>
              <p className="font-mono text-xs">{vehicle.vin}</p>
            </div>
            {vehicle.odometer && (
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Odometer</p>
                <p className="font-medium">{vehicle.odometer.toLocaleString()} mi</p>
              </div>
            )}
          </div>

          {vehicle.notes && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Notes</p>
              <p className="text-sm">{vehicle.notes}</p>
            </div>
          )}
        </div>

        {/* Owner Info */}
        {client && (
          <div className="card-premium p-4">
            <h3 className="font-semibold mb-3">Owner</h3>
            <Link href={`/clients/${client.id}`} className="flex items-center gap-3 hover:bg-muted/50 p-2 -m-2 rounded-lg transition-colors">
              <div className="w-10 h-10 rounded-full bg-[rgb(var(--accent))]/10 flex items-center justify-center">
                <span className="text-sm font-semibold text-[rgb(var(--accent))]">
                  {client.firstName.charAt(0)}{client.lastName.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-medium">{client.firstName} {client.lastName}</p>
                <p className="text-sm text-muted-foreground">{client.email}</p>
              </div>
            </Link>
          </div>
        )}

        {/* Open Damages */}
        {openDamages.length > 0 && (
          <div className="card-premium p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                Open Damages ({openDamages.length})
              </h3>
            </div>
            <div className="space-y-2">
              {openDamages.map(damage => (
                <div key={damage.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium capitalize">{damage.carPart.replace(/_/g, ' ')}</p>
                    <p className="text-xs text-muted-foreground capitalize">{damage.severity} severity</p>
                  </div>
                  <Button size="sm" variant="outline">View</Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Activity Log */}
        <div className="card-premium p-4">
          <h3 className="font-semibold mb-3">Activity Log</h3>
          {events.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No activity yet</p>
          ) : (
            <div className="space-y-2">
              {events.slice(0, 10).map(event => {
                const staff = store.staffUsers.find(s => s.id === event.staffUserId);
                return (
                  <div key={event.id} className="flex items-center gap-3 p-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      event.eventType === 'arrival_after_use' 
                        ? 'bg-success/10 text-success' 
                        : 'bg-primary/10 text-primary'
                    }`}>
                      {event.eventType === 'arrival_after_use' ? (
                        <LogIn className="w-4 h-4" />
                      ) : (
                        <LogOut className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {event.eventType === 'arrival_after_use' ? 'Checked in' : 'Checked out'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        by {staff?.firstName} • {new Date(event.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Check-in Modal */}
      {showCheckInModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-card rounded-t-2xl sm:rounded-2xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-xl font-semibold">Check-in Vehicle</h2>
            <p className="text-sm text-muted-foreground">
              Confirm check-in for {vehicle.make} {vehicle.model} ({vehicle.licensePlate})
            </p>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setShowCheckInModal(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleCheckIn} className="flex-1 btn-dark">
                Confirm Check-in
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Check-out Modal */}
      {showCheckOutModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-card rounded-t-2xl sm:rounded-2xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-xl font-semibold">Check-out Vehicle</h2>
            <p className="text-sm text-muted-foreground">
              Confirm check-out for {vehicle.make} {vehicle.model} ({vehicle.licensePlate})
            </p>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setShowCheckOutModal(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleCheckOut} className="flex-1 btn-dark">
                Confirm Check-out
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
