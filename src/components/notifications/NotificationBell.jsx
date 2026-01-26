import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';

export default function NotificationBell({ userEmail }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications', userEmail],
    queryFn: async () => {
      const results = await base44.entities.Notification.filter({ user_email: userEmail });
      return results.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
    enabled: !!userEmail,
    refetchInterval: 30000 // Poll every 30 seconds
  });

  // Subscribe to real-time notifications
  useEffect(() => {
    if (!userEmail) return;

    const unsubscribe = base44.entities.Notification.subscribe((event) => {
      if (event.data.user_email === userEmail) {
        queryClient.invalidateQueries({ queryKey: ['notifications', userEmail] });
      }
    });

    return unsubscribe;
  }, [userEmail, queryClient]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white text-xs">
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </Button>

      {showDropdown && (
        <NotificationDropdown
          notifications={notifications}
          onClose={() => setShowDropdown(false)}
          userEmail={userEmail}
        />
      )}
    </div>
  );
}