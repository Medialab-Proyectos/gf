'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { getStore, saveStore, DataStore, simulateDelay, checkRandomError } from '../store/data-store';
import { StaffUser, Vehicle, Client, Damage, VehicleEvent, Notification, ActivityLog } from '../types';

interface AppContextType {
  store: DataStore;
  currentUser: StaffUser | null;
  currentFacility: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  refreshStore: () => void;
  addActivityLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<DataStore | null>(null);
  const [toastMessage, setToastMessage] = useState<{ message: string; type: string } | null>(null);

  // Initialize store only on client
  useEffect(() => {
    setStore(getStore());
  }, []);

  const refreshStore = useCallback(() => {
    setStore(getStore());
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    if (!store) return false;
    
    await simulateDelay(500);
    
    // Mock login - any email/password combo works for demo
    const user = store.staffUsers.find(u => u.email.toLowerCase() === email.toLowerCase() && u.status === 'active');
    
    if (user) {
      const updatedStore = {
        ...store,
        currentUser: user,
      };
      setStore(updatedStore);
      saveStore(updatedStore);
      return true;
    }
    
    return false;
  }, [store]);

  const logout = useCallback(() => {
    if (!store) return;
    
    const updatedStore = {
      ...store,
      currentUser: null,
    };
    setStore(updatedStore);
    saveStore(updatedStore);
  }, [store]);

  const addActivityLog = useCallback((log: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    if (!store) return;
    
    const newLog: ActivityLog = {
      ...log,
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
    };
    
    const updatedStore = {
      ...store,
      activityLogs: [newLog, ...store.activityLogs],
    };
    setStore(updatedStore);
    saveStore(updatedStore);
  }, [store]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // Don't render children until store is loaded
  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading GarageFolio...</p>
        </div>
      </div>
    );
  }

  const value: AppContextType = {
    store,
    currentUser: store.currentUser,
    currentFacility: store.currentUser?.facilityId || null,
    login,
    logout,
    refreshStore,
    addActivityLog,
    showToast,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      {toastMessage && (
        <div 
          className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-bottom-2 ${
            toastMessage.type === 'success' ? 'bg-success text-success-foreground' :
            toastMessage.type === 'error' ? 'bg-destructive text-destructive-foreground' :
            'bg-foreground text-background'
          }`}
        >
          {toastMessage.message}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
