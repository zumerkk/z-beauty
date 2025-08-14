import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import NotificationCenter from '../../components/NotificationCenter';
import * as notificationService from '../../services/notificationService';

// Mock the notification service
vi.mock('../../services/notificationService', () => ({
  getNotifications: vi.fn(),
  markAsRead: vi.fn(),
  markAllAsRead: vi.fn(),
  deleteNotification: vi.fn()
}));

// Mock react-router-dom
vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn()
}));

const mockNotifications = [
  {
    _id: '1',
    title: 'Randevu Onaylandı',
    message: 'Saç kesimi randevunuz onaylandı',
    type: 'appointment',
    isRead: false,
    createdAt: new Date('2024-01-15T10:00:00Z').toISOString(),
    data: {
      appointmentId: 'app1',
      serviceId: 'service1'
    }
  },
  {
    _id: '2',
    title: 'Yeni Mesaj',
    message: 'Size yeni bir mesaj geldi',
    type: 'message',
    isRead: true,
    createdAt: new Date('2024-01-14T15:30:00Z').toISOString(),
    data: {
      messageId: 'msg1'
    }
  },
  {
    _id: '3',
    title: 'Sistem Bildirimi',
    message: 'Sistem bakımı tamamlandı',
    type: 'system',
    isRead: false,
    createdAt: new Date('2024-01-13T09:00:00Z').toISOString()
  }
];

describe('NotificationCenter Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    (notificationService.getNotifications as any).mockResolvedValue({
      success: true,
      data: {
        notifications: mockNotifications,
        unreadCount: 2
      }
    });

    (notificationService.markAsRead as any).mockResolvedValue({
      success: true
    });

    (notificationService.markAllAsRead as any).mockResolvedValue({
      success: true
    });

    (notificationService.deleteNotification as any).mockResolvedValue({
      success: true
    });
  });

  it('should render notification center with notifications', async () => {
    render(<NotificationCenter />);

    // Check if notifications are loaded and displayed
    await waitFor(() => {
      expect(screen.getByText('Bildirimler')).toBeInTheDocument();
      expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
      expect(screen.getByText('Yeni Mesaj')).toBeInTheDocument();
      expect(screen.getByText('Sistem Bildirimi')).toBeInTheDocument();
    });

    expect(notificationService.getNotifications).toHaveBeenCalledTimes(1);
  });

  it('should display unread count badge', async () => {
    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument(); // Unread count
    });
  });

  it('should show loading state initially', () => {
    render(<NotificationCenter />);
    
    expect(screen.getByText('Bildirimler yükleniyor...')).toBeInTheDocument();
  });

  it('should handle error state', async () => {
    (notificationService.getNotifications as any).mockResolvedValue({
      success: false,
      error: 'Failed to fetch notifications'
    });

    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Bildirimler yüklenirken hata oluştu')).toBeInTheDocument();
    });
  });

  it('should display empty state when no notifications', async () => {
    (notificationService.getNotifications as any).mockResolvedValue({
      success: true,
      data: {
        notifications: [],
        unreadCount: 0
      }
    });

    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Henüz bildiriminiz yok')).toBeInTheDocument();
    });
  });

  it('should mark notification as read when clicked', async () => {
    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
    });

    // Click on unread notification
    const notification = screen.getByText('Randevu Onaylandı').closest('[data-testid="notification-item"]');
    expect(notification).toBeInTheDocument();
    
    fireEvent.click(notification!);

    await waitFor(() => {
      expect(notificationService.markAsRead).toHaveBeenCalledWith('1');
    });
  });

  it('should mark all notifications as read', async () => {
    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Tümünü Okundu İşaretle')).toBeInTheDocument();
    });

    const markAllButton = screen.getByText('Tümünü Okundu İşaretle');
    fireEvent.click(markAllButton);

    await waitFor(() => {
      expect(notificationService.markAllAsRead).toHaveBeenCalledTimes(1);
    });
  });

  it('should delete notification', async () => {
    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
    });

    // Find and click delete button
    const deleteButtons = screen.getAllByLabelText('Bildirimi sil');
    expect(deleteButtons.length).toBeGreaterThan(0);
    
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(notificationService.deleteNotification).toHaveBeenCalledWith('1');
    });
  });

  it('should filter notifications by type', async () => {
    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
    });

    // Click on appointment filter
    const appointmentFilter = screen.getByText('Randevular');
    fireEvent.click(appointmentFilter);

    // Should only show appointment notifications
    expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
    expect(screen.queryByText('Yeni Mesaj')).not.toBeInTheDocument();
    expect(screen.queryByText('Sistem Bildirimi')).not.toBeInTheDocument();
  });

  it('should filter notifications by read status', async () => {
    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
    });

    // Click on unread filter
    const unreadFilter = screen.getByText('Okunmamış');
    fireEvent.click(unreadFilter);

    // Should only show unread notifications
    expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
    expect(screen.getByText('Sistem Bildirimi')).toBeInTheDocument();
    expect(screen.queryByText('Yeni Mesaj')).not.toBeInTheDocument();
  });

  it('should display correct notification icons', async () => {
    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
    });

    // Check for notification type icons
    const appointmentIcon = screen.getByTestId('appointment-icon');
    const messageIcon = screen.getByTestId('message-icon');
    const systemIcon = screen.getByTestId('system-icon');

    expect(appointmentIcon).toBeInTheDocument();
    expect(messageIcon).toBeInTheDocument();
    expect(systemIcon).toBeInTheDocument();
  });

  it('should format notification timestamps correctly', async () => {
    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
    });

    // Check for relative time formatting
    expect(screen.getByText(/gün önce|saat önce|dakika önce/)).toBeInTheDocument();
  });

  it('should handle notification click navigation', async () => {
    const mockNavigate = vi.fn();
    vi.mocked(require('react-router-dom').useNavigate).mockReturnValue(mockNavigate);

    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
    });

    // Click on appointment notification
    const notification = screen.getByText('Randevu Onaylandı').closest('[data-testid="notification-item"]');
    fireEvent.click(notification!);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/appointments/app1');
    });
  });

  it('should refresh notifications', async () => {
    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
    });

    // Click refresh button
    const refreshButton = screen.getByLabelText('Yenile');
    fireEvent.click(refreshButton);

    await waitFor(() => {
      expect(notificationService.getNotifications).toHaveBeenCalledTimes(2);
    });
  });

  it('should show notification settings', async () => {
    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Bildirimler')).toBeInTheDocument();
    });

    // Click settings button
    const settingsButton = screen.getByLabelText('Bildirim ayarları');
    fireEvent.click(settingsButton);

    expect(screen.getByText('Bildirim Ayarları')).toBeInTheDocument();
  });

  it('should handle real-time notification updates', async () => {
    render(<NotificationCenter />);

    await waitFor(() => {
      expect(screen.getByText('Randevu Onaylandı')).toBeInTheDocument();
    });

    // Simulate new notification
    const newNotification = {
      _id: '4',
      title: 'Yeni Randevu',
      message: 'Yeni bir randevu talebi geldi',
      type: 'appointment',
      isRead: false,
      createdAt: new Date().toISOString()
    };

    // Trigger notification update (this would normally come from WebSocket)
    const event = new CustomEvent('newNotification', { detail: newNotification });
    window.dispatchEvent(event);

    await waitFor(() => {
      expect(screen.getByText('Yeni Randevu')).toBeInTheDocument();
    });
  });
});