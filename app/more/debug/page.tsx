'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { Button } from '@/components/ui/button';
import { ArrowLeft, RefreshCw, Zap, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import { getStore, saveStore, resetStore } from '@/lib/store/data-store';
import { generateSeedData } from '@/lib/store/seed-data';

export default function DebugPage() {
  const router = useRouter();
  const { currentUser, store, refreshStore, showToast } = useApp();
  const [settings, setSettings] = useState(store.settings);

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'super_user') {
      router.push('/more');
    }
  }, [currentUser, router]);

  if (!currentUser || currentUser.role !== 'super_user') {
    return null;
  }

  const handleToggleSetting = (key: keyof typeof settings) => {
    const newSettings = {
      ...settings,
      [key]: !settings[key],
    };
    setSettings(newSettings);
    
    const updatedStore = {
      ...store,
      settings: newSettings,
    };
    saveStore(updatedStore);
    refreshStore();
    showToast(`${key} ${newSettings[key] ? 'enabled' : 'disabled'}`, 'success');
  };

  const handleResetData = () => {
    if (confirm('Reset all data to initial seed?')) {
      resetStore();
      refreshStore();
      showToast('Data reset successfully', 'success');
    }
  };

  const handleGenerate100Vehicles = () => {
    if (confirm('Generate 100 additional vehicles?')) {
      const { randomCarMakeModel, randomColor, randomYear, randomPlate, randomVIN } = require('@/lib/store/seed-data');
      const newVehicles = [];
      
      for (let i = 0; i < 100; i++) {
        const { make, model } = randomCarMakeModel();
        const clientIndex = Math.floor(Math.random() * store.clients.length);
        const client = store.clients[clientIndex];
        
        newVehicles.push({
          id: `vehicle_stress_${Date.now()}_${i}`,
          facilityId: client.facilityId,
          clientId: client.id,
          licensePlate: randomPlate(),
          make,
          model,
          color: randomColor(),
          year: randomYear(),
          vin: randomVIN(),
          status: Math.random() > 0.5 ? 'in_storage' : 'checked_out',
          statusUpdatedAt: new Date().toISOString(),
          initialDocumentation: {
            frontExterior: ['mock'],
            rearExterior: ['mock'],
            leftSide: [],
            rightSide: [],
            interior: [],
          },
          registrationCompleted: true,
          createdByStaffUserId: currentUser.id,
          createdAt: new Date().toISOString(),
        });
      }
      
      const updatedStore = {
        ...store,
        vehicles: [...store.vehicles, ...newVehicles],
      };
      saveStore(updatedStore);
      refreshStore();
      showToast('Generated 100 vehicles', 'success');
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
            <h1 className="text-lg font-semibold">Debug Panel</h1>
            <p className="text-xs text-muted-foreground">Testing & simulation tools</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6 max-w-2xl mx-auto">
        {/* Current Stats */}
        <div className="card-premium p-4">
          <h3 className="font-semibold mb-3">Current Data Stats</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Companies</p>
              <p className="text-2xl font-bold">{store.companies.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Facilities</p>
              <p className="text-2xl font-bold">{store.facilities.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Staff Users</p>
              <p className="text-2xl font-bold">{store.staffUsers.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Clients</p>
              <p className="text-2xl font-bold">{store.clients.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Vehicles</p>
              <p className="text-2xl font-bold">{store.vehicles.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Events</p>
              <p className="text-2xl font-bold">{store.vehicleEvents.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Damages</p>
              <p className="text-2xl font-bold">{store.damages.length}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Activity Logs</p>
              <p className="text-2xl font-bold">{store.activityLogs.length}</p>
            </div>
          </div>
        </div>

        {/* Simulation Modes */}
        <div className="card-premium p-4 space-y-4">
          <h3 className="font-semibold">Simulation Modes</h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <WifiOff className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Slow Network Mode</p>
                  <p className="text-xs text-muted-foreground">Adds 1500ms delay to operations</p>
                </div>
              </div>
              <button
                onClick={() => handleToggleSetting('slowNetworkMode')}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.slowNetworkMode ? 'bg-success' : 'bg-muted'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                  settings.slowNetworkMode ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Random Error Mode</p>
                  <p className="text-xs text-muted-foreground">5% chance of operation failure</p>
                </div>
              </div>
              <button
                onClick={() => handleToggleSetting('randomErrorMode')}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.randomErrorMode ? 'bg-success' : 'bg-muted'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                  settings.randomErrorMode ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Capacity Full Mode</p>
                  <p className="text-xs text-muted-foreground">Simulate no available space</p>
                </div>
              </div>
              <button
                onClick={() => handleToggleSetting('capacityFullMode')}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.capacityFullMode ? 'bg-success' : 'bg-muted'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                  settings.capacityFullMode ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>
          </div>
        </div>

        {/* Data Actions */}
        <div className="card-premium p-4 space-y-3">
          <h3 className="font-semibold">Data Actions</h3>
          
          <Button
            onClick={handleResetData}
            variant="outline"
            className="w-full justify-start"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset All Data
          </Button>

          <Button
            onClick={handleGenerate100Vehicles}
            variant="outline"
            className="w-full justify-start"
          >
            <Zap className="w-4 h-4 mr-2" />
            Generate 100 Extra Vehicles
          </Button>
        </div>

        {/* Branding */}
        <div className="card-premium p-4 space-y-4">
          <h3 className="font-semibold">Brand Mode</h3>
          <div className="flex gap-3">
            <Button
              onClick={() => {
                const newSettings = { ...settings, brandMode: 'black' as const };
                setSettings(newSettings);
                saveStore({ ...store, settings: newSettings });
                refreshStore();
              }}
              variant={settings.brandMode === 'black' ? 'default' : 'outline'}
              className="flex-1"
            >
              Black Label
            </Button>
            <Button
              onClick={() => {
                const newSettings = { ...settings, brandMode: 'white' as const };
                setSettings(newSettings);
                saveStore({ ...store, settings: newSettings });
                refreshStore();
              }}
              variant={settings.brandMode === 'white' ? 'default' : 'outline'}
              className="flex-1"
            >
              White Label
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Switch between black and white label modes (visual theme changes)
          </p>
        </div>
      </div>
    </div>
  );
}
