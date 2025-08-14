import { io, Socket } from 'socket.io-client';
import { toast } from 'react-hot-toast';

interface NotificationData {
  notificationId: string;
  title: string;
  message: string;
  type: string;
  priority: string;
  createdAt: string;
}

class SocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private listeners: Map<string, Function[]> = new Map();

  connect(token: string): void {
    if (this.socket?.connected) {
      return;
    }

    const serverUrl = import.meta.env.VITE_API_URL || 'http://localhost:5001';
    
    this.socket = io(serverUrl, {
      auth: {
        token
      },
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true
    });

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected successfully');
      this.reconnectAttempts = 0;
      this.emit('user:online');
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      if (reason === 'io server disconnect') {
        // Server disconnected, try to reconnect
        this.handleReconnect();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.handleReconnect();
    });

    // Real-time notification handler
    this.socket.on('notification:new', (data: NotificationData) => {
      console.log('New notification received:', data);
      
      // Show toast notification
      toast.success(data.title, {
        duration: 5000,
        position: 'top-right'
      });

      // Emit to listeners
      this.emitToListeners('notification:new', data);
    });

    // Appointment updates
    this.socket.on('appointment:updated', (data) => {
      console.log('Appointment updated:', data);
      this.emitToListeners('appointment:updated', data);
    });

    // User status updates
    this.socket.on('user:status', (data) => {
      console.log('User status updated:', data);
      this.emitToListeners('user:status', data);
    });

    // System announcements
    this.socket.on('system:announcement', (data) => {
      console.log('System announcement:', data);
      toast(data.message, {
        duration: 8000,
        position: 'top-center',
        icon: '📢'
      });
      this.emitToListeners('system:announcement', data);
    });
  }

  private handleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    setTimeout(() => {
      if (this.socket) {
        this.socket.connect();
      }
    }, delay);
  }

  private emitToListeners(event: string, data: any): void {
    const listeners = this.listeners.get(event) || [];
    listeners.forEach(listener => {
      try {
        listener(data);
      } catch (error) {
        console.error('Error in socket listener:', error);
      }
    });
  }

  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback?: Function): void {
    if (!callback) {
      this.listeners.delete(event);
      return;
    }

    const listeners = this.listeners.get(event) || [];
    const index = listeners.indexOf(callback);
    if (index > -1) {
      listeners.splice(index, 1);
    }
  }

  emit(event: string, data?: any): void {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit event:', event);
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
    this.reconnectAttempts = 0;
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Notification specific methods
  joinNotificationRoom(userId: string): void {
    this.emit('join:notifications', { userId });
  }

  leaveNotificationRoom(userId: string): void {
    this.emit('leave:notifications', { userId });
  }

  // User status methods
  updateUserStatus(status: 'online' | 'away' | 'busy' | 'offline'): void {
    this.emit('user:status:update', { status });
  }

  // Appointment methods
  joinAppointmentRoom(appointmentId: string): void {
    this.emit('join:appointment', { appointmentId });
  }

  leaveAppointmentRoom(appointmentId: string): void {
    this.emit('leave:appointment', { appointmentId });
  }
}

// Create singleton instance
const socketService = new SocketService();
export default socketService;