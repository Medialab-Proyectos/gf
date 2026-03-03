'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Camera, Check, X, Plus, Car } from 'lucide-react';
import { Vehicle } from '@/lib/types';
import { saveStore } from '@/lib/store/data-store';
import { generateId, randomVIN } from '@/lib/store/seed-data';
import { CreateMemberModal } from '@/components/shared/create-member-modal';

type Step = 0 | 1 | 2 | 3;

export default function VehicleRegisterPage() {
  const router = useRouter();
  const { currentUser, store, showToast, addActivityLog, refreshStore } = useApp();
  const [step, setStep] = useState<Step>(0);
  const [rearPhoto, setRearPhoto] = useState<string | null>(null);
  const [showCreateMember, setShowCreateMember] = useState(false);
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    color: '',
    licensePlate: '',
    vin: '',
    clientId: '',
    odometer: '',
    notes: '',
    registrationExpDate: '',
    insuranceExpDate: '',
  });
  const [photos, setPhotos] = useState({
    front: [] as string[],
    rear: [] as string[],
    left: [] as string[],
    right: [] as string[],
    interior: [] as string[],
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!currentUser) {
    router.push('/');
    return null;
  }

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>, section?: keyof typeof photos) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      
      if (step === 0 || step === 1) {
        setRearPhoto(dataUrl);
      } else if (section) {
        setPhotos(prev => ({
          ...prev,
          [section]: [...prev[section], dataUrl].slice(0, 4),
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!formData.clientId) {
      showToast('Please select a client', 'error');
      return;
    }

    const newVehicle: Vehicle = {
      id: generateId('vehicle'),
      facilityId: currentUser.facilityId,
      clientId: formData.clientId,
      licensePlate: formData.licensePlate.toUpperCase(),
      make: formData.make,
      model: formData.model,
      color: formData.color,
      year: formData.year,
      vin: formData.vin || randomVIN(),
      status: 'checked_out',
      statusUpdatedAt: new Date().toISOString(),
      registrationExpDate: formData.registrationExpDate || undefined,
      insuranceExpDate: formData.insuranceExpDate || undefined,
      initialDocumentation: {
        frontExterior: photos.front,
        rearExterior: rearPhoto ? [rearPhoto, ...photos.rear] : photos.rear,
        leftSide: photos.left,
        rightSide: photos.right,
        interior: photos.interior,
      },
      odometer: formData.odometer ? parseInt(formData.odometer) : undefined,
      notes: formData.notes,
      registrationCompleted: !!(
        formData.make &&
        formData.model &&
        formData.licensePlate &&
        formData.clientId &&
        rearPhoto &&
        formData.registrationExpDate &&
        formData.insuranceExpDate
      ),
      createdByStaffUserId: currentUser.id,
      createdAt: new Date().toISOString(),
    };

    const updatedStore = {
      ...store,
      vehicles: [...store.vehicles, newVehicle],
    };
    
    saveStore(updatedStore);
    
    addActivityLog({
      entityType: 'vehicle',
      entityId: newVehicle.id,
      action: 'Vehicle registered',
      actorId: currentUser.id,
      actorName: `${currentUser.firstName} ${currentUser.lastName}`,
    });
    
    refreshStore();
    showToast('Vehicle registered successfully', 'success');
    router.push('/vehicles');
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="w-24 h-24 rounded-full bg-[rgb(var(--accent))] mx-auto flex items-center justify-center">
                <Camera className="w-12 h-12 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold mb-2">Let's add your first car</h2>
                <p className="text-sm text-muted-foreground">
                  Take a photo of your car's rear end to get started, or add details manually
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  handlePhotoCapture(e);
                  if (e.target.files?.[0]) {
                    setTimeout(() => setStep(1), 300);
                  }
                }}
                className="hidden"
              />
              
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-12 btn-dark"
              >
                <Camera className="w-5 h-5 mr-2" />
                Take Photo
              </Button>

              <Button
                variant="outline"
                onClick={() => setStep(1)}
                className="w-full h-12"
              >
                Add Manually
              </Button>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            {rearPhoto && (
              <div className="relative rounded-xl overflow-hidden">
                <img src={rearPhoto} alt="Rear view" className="w-full rounded-xl" />
                
                {/* Success Badge - Verde suave M3 con animación scale + fade */}
                <div className="absolute top-3 right-3 animate-in fade-in zoom-in duration-300">
                  <div className="bg-success text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-lg">
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    Vehicle detected
                  </div>
                </div>
                
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setRearPhoto(null)}
                  className="absolute bottom-3 right-3 shadow-md hover:shadow-lg transition-all active:scale-95"
                >
                  Change Photo
                </Button>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="make">Brand *</Label>
                <Input
                  id="make"
                  value={formData.make}
                  onChange={(e) => setFormData(prev => ({ ...prev, make: e.target.value }))}
                  placeholder="e.g. Porsche"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="model">Model *</Label>
                <Input
                  id="model"
                  value={formData.model}
                  onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                  placeholder="e.g. 911"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="year">Year *</Label>
                  <Input
                    id="year"
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="color">Color *</Label>
                  <Input
                    id="color"
                    value={formData.color}
                    onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                    placeholder="Black"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="plate">License Plate *</Label>
                <Input
                  id="plate"
                  value={formData.licensePlate}
                  onChange={(e) => setFormData(prev => ({ ...prev, licensePlate: e.target.value.toUpperCase() }))}
                  placeholder="ABC123"
                  required
                  className="uppercase"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="vin">VIN (17 characters)</Label>
                <Input
                  id="vin"
                  value={formData.vin}
                  onChange={(e) => setFormData(prev => ({ ...prev, vin: e.target.value.toUpperCase() }))}
                  placeholder="Leave blank to auto-generate"
                  maxLength={17}
                  className="uppercase font-mono text-sm"
                />
                {formData.vin && formData.vin.length !== 17 && formData.vin.length > 0 && (
                  <p className="text-xs text-destructive">VIN must be exactly 17 characters</p>
                )}
              </div>
            </div>

            {!rearPhoto && (
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                <Camera className="w-4 h-4 mr-2" />
                Add Rear Photo
              </Button>
            )}
          </div>
        );

      case 2:
        const clients = store.clients.filter(c => c.facilityId === currentUser.facilityId && c.status === 'active');
        
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="client">Select Owner/Member *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateMember(true)}
                  className="text-xs"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  New Member
                </Button>
              </div>
              <select
                id="client"
                value={formData.clientId}
                onChange={(e) => setFormData(prev => ({ ...prev, clientId: e.target.value }))}
                className="w-full h-12 px-3 rounded-lg border border-input bg-background"
                required
              >
                <option value="">Choose member...</option>
                {clients.map(client => (
                  <option key={client.id} value={client.id}>
                    {client.firstName} {client.lastName}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Facility</Label>
              <Input
                value={store.facilities.find(f => f.id === currentUser.facilityId)?.name || ''}
                disabled
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">
                Assigned to your current facility
              </p>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Documentation Photos (up to 4 each)</Label>
              <p className="text-xs text-muted-foreground">Optional but recommended for complete registration</p>
            </div>

            {['front', 'left', 'right', 'interior'].map((section) => (
              <div key={section} className="space-y-2">
                <Label className="capitalize">{section} Exterior</Label>
                <div className="grid grid-cols-4 gap-2">
                  {photos[section as keyof typeof photos].map((photo, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                      <img src={photo} alt={`${section} ${idx + 1}`} className="object-cover w-full h-full" />
                    </div>
                  ))}
                  {photos[section as keyof typeof photos].length < 4 && (
                    <label className="aspect-square rounded-lg border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => handlePhotoCapture(e, section as keyof typeof photos)}
                        className="hidden"
                      />
                      <Camera className="w-6 h-6 text-muted-foreground" />
                    </label>
                  )}
                </div>
              </div>
            ))}

            <div className="space-y-4 pt-4 border-t">
              <div className="space-y-2">
                <Label htmlFor="odometer">Odometer Reading</Label>
                <Input
                  id="odometer"
                  type="number"
                  value={formData.odometer}
                  onChange={(e) => setFormData(prev => ({ ...prev, odometer: e.target.value }))}
                  placeholder="Current mileage"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="regExp">Registration Exp *</Label>
                  <Input
                    id="regExp"
                    type="date"
                    value={formData.registrationExpDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, registrationExpDate: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="insExp">Insurance Exp *</Label>
                  <Input
                    id="insExp"
                    type="date"
                    value={formData.insuranceExpDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, insuranceExpDate: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional information..."
                  rows={3}
                />
              </div>
            </div>
          </div>
        );
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.make && formData.model && formData.licensePlate && formData.color;
      case 2:
        return formData.clientId;
      case 3:
        return true;
      default:
        return true;
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Stepper Header - Premium Dark Style */}
      <div className="bg-[rgb(var(--surface-dark))] text-white sticky top-0 z-30 shadow-lg">
        <div className="px-4 py-5 flex items-center gap-4">
          <button 
            onClick={() => step === 0 ? router.back() : setStep((step - 1) as Step)}
            className="hover:opacity-70 transition-opacity active:scale-95"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          
          {step > 0 && (
            <div className="flex items-center gap-3 flex-1">
              {/* Ícono circular dorado */}
              <div className="w-10 h-10 rounded-full bg-[rgb(var(--accent))] flex items-center justify-center flex-shrink-0">
                <Car className="w-5 h-5 text-white" />
              </div>
              
              <div className="flex-1 min-w-0">
                {/* STEP X OF Y en uppercase tracking */}
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[rgb(var(--accent))] mb-0.5">
                  Step {step} of 3
                </p>
                {/* Título del paso */}
                <h1 className="text-base font-semibold leading-tight">
                  {step === 1 && 'Confirm Vehicle'}
                  {step === 2 && 'Ownership & Facility'}
                  {step === 3 && 'Initial Documentation'}
                </h1>
              </div>
            </div>
          )}
          
          {step === 0 && (
            <div className="flex-1">
              <h1 className="text-lg font-semibold">Add New Vehicle</h1>
            </div>
          )}
        </div>
        
        {/* Indicador de progreso horizontal fino */}
        {step > 0 && (
          <div className="h-0.5 bg-white/10">
            <div
              className="h-full bg-[rgb(var(--accent))] transition-all duration-300 ease-out"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 max-w-2xl mx-auto">
        {renderStep()}
      </div>

      {/* Bottom CTA */}
      {step > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t border-border">
          <div className="max-w-2xl mx-auto">
            <Button
              onClick={() => {
                if (step === 3) {
                  handleSubmit();
                } else {
                  setStep((step + 1) as Step);
                }
              }}
              disabled={!canProceed()}
              className="w-full h-12 btn-dark"
            >
              {step === 3 ? 'Complete Registration' : 'Continue'}
            </Button>
          </div>
        </div>
      )}

      {/* Create Member Modal */}
      <CreateMemberModal
        open={showCreateMember}
        onClose={() => setShowCreateMember(false)}
        onMemberCreated={(memberId) => {
          setFormData(prev => ({ ...prev, clientId: memberId }));
          refreshStore();
        }}
      />
    </div>
  );
}
