'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Camera, Check, AlertCircle } from 'lucide-react';
import { Vehicle, Damage } from '@/lib/types';
import PhotoCapture from '@/components/shared/photo-capture';

const CAR_PARTS = [
  { id: 'front_bumper', label: 'Front Bumper', x: 50, y: 10 },
  { id: 'hood', label: 'Hood', x: 50, y: 25 },
  { id: 'windshield', label: 'Windshield', x: 50, y: 35 },
  { id: 'roof', label: 'Roof', x: 50, y: 50 },
  { id: 'left_front_door', label: 'Left Front Door', x: 20, y: 50 },
  { id: 'left_rear_door', label: 'Left Rear Door', x: 20, y: 65 },
  { id: 'right_front_door', label: 'Right Front Door', x: 80, y: 50 },
  { id: 'right_rear_door', label: 'Right Rear Door', x: 80, y: 65 },
  { id: 'rear_bumper', label: 'Rear Bumper', x: 50, y: 90 },
  { id: 'trunk', label: 'Trunk', x: 50, y: 80 },
];

export default function CheckInPage() {
  const router = useRouter();
  const params = useParams();
  const { store, currentUser, refreshStore, showToast } = useApp();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [selectedParts, setSelectedParts] = useState<string[]>([]);
  const [currentDamage, setCurrentDamage] = useState<{ part: string; photos: string[]; notes: string } | null>(null);
  const [allDamages, setAllDamages] = useState<Array<{ part: string; photos: string[]; notes: string; severity: 'low' | 'medium' | 'high' }>>([]);
  const [step, setStep] = useState<'validation' | 'car-layout' | 'capture-damage' | 'review'>('validation');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const vehicleData = store.vehicles.find(v => v.id === params.id);
    setVehicle(vehicleData || null);
  }, [params.id, store.vehicles]);

  const handlePartClick = (partId: string) => {
    if (selectedParts.includes(partId)) {
      setSelectedParts(selectedParts.filter(p => p !== partId));
      setAllDamages(allDamages.filter(d => d.part !== partId));
    } else {
      setSelectedParts([...selectedParts, partId]);
      setCurrentDamage({ part: partId, photos: [], notes: '' });
      setStep('capture-damage');
    }
  };

  const handleSaveDamage = (severity: 'low' | 'medium' | 'high') => {
    if (currentDamage) {
      setAllDamages([...allDamages, { ...currentDamage, severity }]);
      setCurrentDamage(null);
      setStep('car-layout');
    }
  };

  const handleSkipDamage = () => {
    if (currentDamage) {
      setSelectedParts(selectedParts.filter(p => p !== currentDamage.part));
      setCurrentDamage(null);
      setStep('car-layout');
    }
  };

  const handleComplete = async () => {
    if (!vehicle || !currentUser) return;
    
    setLoading(true);
    
    try {
      const timestamp = new Date().toISOString();
      const eventId = `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Create damages
      const newDamages: Damage[] = allDamages.map((damage, index) => ({
        id: `dmg_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 9)}`,
        vehicleId: vehicle.id,
        eventId: eventId,
        status: 'open' as const,
        carPart: damage.part,
        severity: damage.severity,
        photos: damage.photos,
        notes: damage.notes,
        createdAt: timestamp,
      }));

      // Update vehicle status
      const updatedVehicles = store.vehicles.map(v => 
        v.id === vehicle.id 
          ? { ...v, status: 'in_storage' as const }
          : v
      );

      // Create vehicle event
      const newEvent = {
        event_id: eventId,
        event_type: 'arrival_after_use' as const,
        vehicle_id: vehicle.id,
        facility_id: vehicle.facilityId,
        staff_user_id: currentUser.id,
        timestamp: timestamp,
        damagesCaptured: allDamages.map(d => d.part),
        notes: '',
      };

      // Create notification if damages exist
      const newNotifications = allDamages.length > 0 ? [{
        id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'new_damage_recorded' as const,
        audience: 'individual' as const,
        clientId: vehicle.clientId,
        title: 'New Damage Recorded',
        message: `${allDamages.length} damage(s) recorded during check-in for ${vehicle.make} ${vehicle.model}`,
        status: 'sent' as const,
        createdAt: timestamp,
      }] : [];

      // Save to store
      const { saveStore } = await import('@/lib/store/data-store');
      saveStore({
        vehicles: updatedVehicles,
        vehicleEvents: [...store.vehicleEvents, newEvent],
        damages: [...store.damages, ...newDamages],
        notifications: [...store.notifications, ...newNotifications],
      });

      refreshStore();
      showToast(`Vehicle checked in successfully${allDamages.length > 0 ? ` with ${allDamages.length} damage(s) recorded` : ''}`, 'success');
      
      router.push(`/vehicles/${vehicle.id}`);
    } catch (error) {
      console.error('[v0] Check-in error:', error);
      showToast('Failed to check in vehicle', 'error');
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

  if (step === 'validation') {
    const canCheckIn = vehicle.registrationCompleted && vehicle.status === 'checked_out';
    
    return (
      <div className="min-h-screen bg-background pb-20">
        <header className="bg-[hsl(var(--surface-dark))] text-white p-4 sticky top-0 z-10">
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
              <h1 className="font-semibold">Check-In Vehicle</h1>
              <p className="text-sm text-white/70">{vehicle.make} {vehicle.model}</p>
            </div>
          </div>
        </header>

        <div className="p-4 space-y-4">
          <div className={`card-premium p-6 space-y-4 ${!canCheckIn ? 'border-destructive' : 'border-success'}`}>
            <div className="flex items-start gap-3">
              {canCheckIn ? (
                <Check className="w-6 h-6 text-success flex-shrink-0 mt-1" />
              ) : (
                <AlertCircle className="w-6 h-6 text-destructive flex-shrink-0 mt-1" />
              )}
              <div className="flex-1">
                <h3 className="font-semibold mb-2">
                  {canCheckIn ? 'Ready for Check-In' : 'Cannot Check In'}
                </h3>
                
                {!vehicle.registrationCompleted && (
                  <p className="text-sm text-destructive mb-3">
                    Registration incomplete — complete required steps to proceed.
                  </p>
                )}
                
                {vehicle.status === 'in_storage' && (
                  <p className="text-sm text-destructive mb-3">
                    Vehicle is already checked in. Please check out first.
                  </p>
                )}
                
                {vehicle.status === 'archived' && (
                  <p className="text-sm text-destructive mb-3">
                    Vehicle is archived. Please unarchive first.
                  </p>
                )}
              </div>
            </div>

            {canCheckIn ? (
              <Button 
                onClick={() => setStep('car-layout')}
                className="w-full btn-dark"
              >
                Continue to Damage Inspection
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
        </div>
      </div>
    );
  }

  if (step === 'car-layout') {
    return (
      <div className="min-h-screen bg-background pb-20">
        <header className="bg-[hsl(var(--surface-dark))] text-white p-4 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={() => router.back()}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1">
              <h1 className="font-semibold">Damage Inspection</h1>
              <p className="text-sm text-white/70">Select damaged parts</p>
            </div>
          </div>
        </header>

        <div className="p-4 space-y-6">
          <div className="card-premium p-4">
            <div className="relative w-full aspect-[2/3] bg-muted/20 rounded-lg">
              {/* Simple car outline SVG */}
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <ellipse cx="50" cy="50" rx="25" ry="40" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted-foreground/30" />
                
                {CAR_PARTS.map(part => (
                  <circle
                    key={part.id}
                    cx={part.x}
                    cy={part.y}
                    r="4"
                    className={`cursor-pointer transition-all ${
                      selectedParts.includes(part.id)
                        ? 'fill-destructive stroke-destructive'
                        : 'fill-muted stroke-muted-foreground hover:fill-destructive/50'
                    }`}
                    strokeWidth="1"
                    onClick={() => handlePartClick(part.id)}
                  />
                ))}
              </svg>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Selected Parts ({selectedParts.length})
            </h3>
            {selectedParts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No damages selected</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedParts.map(partId => {
                  const part = CAR_PARTS.find(p => p.id === partId);
                  return (
                    <div key={partId} className="bg-destructive/10 text-destructive px-3 py-1 rounded-full text-sm">
                      {part?.label}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <Button 
            onClick={() => setStep('review')}
            className="w-full btn-dark"
          >
            {selectedParts.length === 0 ? 'Complete Check-In (No Damages)' : 'Review & Complete'}
          </Button>
        </div>
      </div>
    );
  }

  if (step === 'capture-damage' && currentDamage) {
    const part = CAR_PARTS.find(p => p.id === currentDamage.part);
    
    return (
      <div className="min-h-screen bg-background pb-20">
        <header className="bg-[hsl(var(--surface-dark))] text-white p-4 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={handleSkipDamage}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-semibold">Document Damage</h1>
              <p className="text-sm text-white/70">{part?.label}</p>
            </div>
          </div>
        </header>

        <div className="p-4 space-y-6">
          <PhotoCapture
            maxPhotos={4}
            photos={currentDamage.photos}
            onPhotosChange={(photos) => setCurrentDamage({ ...currentDamage, photos })}
          />

          <div className="space-y-2">
            <label className="text-sm font-medium">Notes (optional)</label>
            <Textarea
              value={currentDamage.notes}
              onChange={(e) => setCurrentDamage({ ...currentDamage, notes: e.target.value })}
              placeholder="Describe the damage..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Severity</label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                onClick={() => handleSaveDamage('low')}
                className="h-12"
              >
                Low
              </Button>
              <Button
                variant="outline"
                onClick={() => handleSaveDamage('medium')}
                className="h-12"
              >
                Medium
              </Button>
              <Button
                variant="outline"
                onClick={() => handleSaveDamage('high')}
                className="h-12 border-destructive text-destructive hover:bg-destructive hover:text-white"
              >
                High
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'review') {
    return (
      <div className="min-h-screen bg-background pb-20">
        <header className="bg-[hsl(var(--surface-dark))] text-white p-4 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={() => setStep('car-layout')}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-semibold">Review Check-In</h1>
              <p className="text-sm text-white/70">{allDamages.length} damage(s) recorded</p>
            </div>
          </div>
        </header>

        <div className="p-4 space-y-4">
          {allDamages.map((damage, index) => {
            const part = CAR_PARTS.find(p => p.id === damage.part);
            return (
              <div key={index} className="card-premium p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{part?.label}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    damage.severity === 'high' ? 'bg-destructive/10 text-destructive' :
                    damage.severity === 'medium' ? 'bg-yellow-500/10 text-yellow-700' :
                    'bg-muted text-muted-foreground'
                  }`}>
                    {damage.severity}
                  </span>
                </div>
                {damage.photos.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto">
                    {damage.photos.map((photo, i) => (
                      <img key={i} src={photo} alt="" className="w-20 h-20 object-cover rounded" />
                    ))}
                  </div>
                )}
                {damage.notes && (
                  <p className="text-sm text-muted-foreground">{damage.notes}</p>
                )}
              </div>
            );
          })}

          <Button 
            onClick={handleComplete}
            disabled={loading}
            className="w-full btn-dark"
          >
            {loading ? 'Completing Check-In...' : 'Complete Check-In'}
          </Button>
        </div>
      </div>
    );
  }

  return null;
}
