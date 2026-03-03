'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/context/app-context';
import { BottomNav } from '@/components/layout/bottom-nav';
import { Button } from '@/components/ui/button';
import { Send, AlertCircle, Info, Bell, Settings } from 'lucide-react';
import { Notification } from '@/lib/types';
import Link from 'next/link';

export default function NotificationsPage() {
  const router = useRouter();
  const { currentUser, store } = useApp();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
      return;
    }

    const sorted = [...store.notifications].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setNotifications(sorted);
  }, [currentUser, store, router]);

  if (!currentUser) {
    return null;
  }

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'new_damage_recorded':
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      case 'registration_incomplete':
        return <AlertCircle className="w-5 h-5 text-amber-500" />;
      case 'registration_expiring_30d':
      case 'insurance_expiring_30d':
        return <Info className="w-5 h-5 text-primary" />;
      default:
        return <Bell className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: Notification['status']) => {
    switch (status) {
      case 'sent':
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-success/10 text-success">Sent</span>;
      case 'scheduled':
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary">Scheduled</span>;
      case 'draft':
        return <span className="px-2 py-1 text-xs font-medium rounded-full bg-muted text-muted-foreground">Draft</span>;
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-30">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-2xl font-bold">Notifications</h1>
            <Link href="/notifications/settings">
              <Button size="sm" variant="ghost">
                <Settings className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          
          <Button className="w-full btn-gold">
            <Send className="w-4 h-4 mr-2" />
            Send Broadcast Message
          </Button>
        </div>
      </div>

      {/* Notification List */}
      <div className="p-4 space-y-3 max-w-2xl mx-auto">
        {notifications.length === 0 ? (
          <div className="card-premium p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <Bell className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">No notifications yet</p>
          </div>
        ) : (
          notifications.map(notification => {
            const client = notification.clientId 
              ? store.clients.find(c => c.id === notification.clientId)
              : null;

            return (
              <div key={notification.id} className="card-premium p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    {getNotificationIcon(notification.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-sm">{notification.title}</h3>
                      {getStatusBadge(notification.status)}
                    </div>

                    <p className="text-sm text-muted-foreground mb-2">
                      {notification.message}
                    </p>

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {notification.audience === 'individual' && client 
                          ? `To: ${client.firstName} ${client.lastName}`
                          : 'To: All clients'}
                      </span>
                      <span>{new Date(notification.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <BottomNav />
    </div>
  );
}
