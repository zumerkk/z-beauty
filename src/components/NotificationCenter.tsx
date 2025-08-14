import React, { useState, useEffect } from 'react';
import { Bell, X, Check, Clock, AlertCircle, Info } from 'lucide-react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { useAuth } from '../hooks/useAuth';
import socketService from '../services/socketService';
import { toast } from 'react-hot-toast';
import { authService } from '../services/authService';

interface Notification {
  notificationId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'appointment' | 'payment' | 'system';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  createdAt: string;
  read: boolean;
  actionUrl?: string;
  actionText?: string;
  category?: string;
}

interface NotificationCenterProps {
  className?: string;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ className = '' }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const token = authService.getToken();

  // Load notifications and setup WebSocket
  useEffect(() => {
    const mockNotifications: Notification[] = [
      {
        notificationId: '1',
        title: 'Randevu Onaylandı',
        message: 'Saç Bakımı randevunuz 25 Aralık 14:00 için onaylandı.',
        type: 'success',
        priority: 'normal',
        createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
        read: false,
        actionUrl: '/appointments',
        actionText: 'Randevuları Görüntüle'
      },
      {
        notificationId: '2',
        title: 'Randevu Hatırlatması',
        message: 'Yarın saat 10:00\'da randevunuz bulunmaktadır.',
        type: 'info',
        priority: 'normal',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
        read: false
      },
      {
        notificationId: '3',
        title: 'Ödeme Başarılı',
        message: '₺150 tutarındaki ödemeniz başarıyla alındı.',
        type: 'success',
        priority: 'normal',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
        read: true
      },
      {
        notificationId: '4',
        title: 'Yeni Hizmet Eklendi',
        message: 'Cilt Bakımı kategorisinde yeni hizmetler eklendi.',
        type: 'info',
        priority: 'normal',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
        read: true
      }
    ];
    setNotifications(mockNotifications);
    
    // Setup WebSocket connection if user is authenticated
    if (user && token) {
      socketService.connect(token);
      
      // Listen for new notifications
      socketService.on('notification:new', (data: any) => {
        const newNotification: Notification = {
          notificationId: data.notificationId,
          title: data.title,
          message: data.message,
          type: data.type || 'info',
          priority: data.priority || 'normal',
          createdAt: data.createdAt,
          read: false
        };
        
        setNotifications(prev => [newNotification, ...prev]);
      });
    }
    
    return () => {
      if (user) {
        socketService.disconnect();
      }
    };
  }, [user, token]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success':
        return <Check className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const formatTimestamp = (createdAt: string) => {
    const now = new Date();
    const timestamp = new Date(createdAt);
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 60) {
      return `${minutes} dakika önce`;
    } else if (hours < 24) {
      return `${hours} saat önce`;
    } else {
      return `${days} gün önce`;
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.notificationId === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(notification => notification.notificationId !== notificationId));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Notification Bell */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-purple-600 transition-colors"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Panel */}
          <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg shadow-xl border z-50 max-h-96 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b bg-gray-50">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Bildirimler</h3>
                <div className="flex items-center space-x-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-sm text-purple-600 hover:text-purple-700"
                    >
                      Tümünü Okundu İşaretle
                    </button>
                  )}
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Notifications List */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Bell className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Henüz bildirim yok</p>
                </div>
              ) : (
                <div className="divide-y">
                  {notifications.map((notification) => (
                    <div
                      key={notification.notificationId}
                      className={`p-4 hover:bg-gray-50 transition-colors ${
                        !notification.read ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-1">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="font-medium text-gray-900 text-sm">
                                {notification.title}
                              </p>
                              <p className="text-gray-600 text-sm mt-1">
                                {notification.message}
                              </p>
                              <div className="flex items-center mt-2 space-x-4">
                                <span className="text-xs text-gray-500 flex items-center">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {formatTimestamp(notification.createdAt)}
                                </span>
                                {notification.actionUrl && notification.actionText && (
                                  <a
                                    href={notification.actionUrl}
                                    className="text-xs text-purple-600 hover:text-purple-700 font-medium"
                                    onClick={() => setIsOpen(false)}
                                  >
                                    {notification.actionText}
                                  </a>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center space-x-1 ml-2">
                              {!notification.read && (
                                <button
                                  onClick={() => markAsRead(notification.notificationId)}
                                  className="text-blue-600 hover:text-blue-700 p-1"
                                  title="Okundu işaretle"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => deleteNotification(notification.notificationId)}
                                className="text-gray-400 hover:text-red-600 p-1"
                                title="Sil"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="p-3 border-t bg-gray-50">
                <div className="flex justify-between items-center">
                  <button
                    onClick={clearAll}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    Tümünü Temizle
                  </button>
                  <a
                    href="/notifications"
                    className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                    onClick={() => setIsOpen(false)}
                  >
                    Tümünü Görüntüle
                  </a>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationCenter;