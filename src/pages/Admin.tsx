import React, { useState, useEffect } from 'react';
import { 
  Calendar, Users, Settings, BarChart3, Plus, Edit, Trash2, Eye, 
  TrendingUp, DollarSign, Clock, Star, Bell, Search, Filter,
  Download, RefreshCw, ChevronDown, Activity, Target, Award,
  Zap, Heart, MessageSquare, Phone, Mail, MapPin, CheckCircle,
  AlertCircle, XCircle, ArrowUp, ArrowDown, MoreHorizontal,
  Home, Briefcase, FileText, Layers, Grid3X3,
  Maximize2, Minimize2, RotateCcw, Share2, Bookmark,
  Cpu, Database, Globe, Shield, Wifi, Battery, Signal
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useServiceStore } from '@/store/serviceStore';
import { useStaffStore } from '@/store/staffStore';
import { useAppointmentStore } from '@/store/appointmentStore';
import { toast } from 'sonner';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import AnalyticsDashboard from '../components/analytics/AnalyticsDashboard';
import PerformanceDashboard from '../components/performance/PerformanceDashboard';

type AdminTab = 'dashboard' | 'appointments' | 'services' | 'staff' | 'reports' | 'analytics' | 'performance';

const Admin: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState('today');
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'success', message: 'Yeni randevu onaylandı', time: '5 dk önce', priority: 'high' },
    { id: 2, type: 'warning', message: 'Personel izin talebi bekliyor', time: '15 dk önce', priority: 'medium' },
    { id: 3, type: 'info', message: 'Günlük rapor hazır', time: '1 saat önce', priority: 'low' },
    { id: 4, type: 'success', message: 'Ödeme başarıyla alındı', time: '10 dk önce', priority: 'high' },
    { id: 5, type: 'warning', message: 'Stok azalıyor: Saç kremi', time: '30 dk önce', priority: 'medium' }
  ]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [realTimeData, setRealTimeData] = useState({
    activeUsers: 24,
    todayRevenue: 3450,
    pendingAppointments: 8,
    systemHealth: 98
  });
  
  // Admin erişim kontrolü
  useEffect(() => {
    const adminToken = localStorage.getItem('admin_token');
    if (!adminToken) {
      toast.error('Bu sayfaya erişim için admin girişi gereklidir!');
      navigate('/admin-login');
    }
  }, [navigate]);
  
  // Mock data for charts
  const revenueData = [
    { name: 'Ocak', revenue: 45000, appointments: 120 },
    { name: 'Şubat', revenue: 52000, appointments: 140 },
    { name: 'Mart', revenue: 48000, appointments: 130 },
    { name: 'Nisan', revenue: 61000, appointments: 165 },
    { name: 'Mayıs', revenue: 55000, appointments: 150 },
    { name: 'Haziran', revenue: 67000, appointments: 180 }
  ];
  
  const serviceDistribution = [
    { name: 'Saç Kesimi', value: 35, color: '#FF6B9D' },
    { name: 'Makyaj', value: 25, color: '#C44569' },
    { name: 'Cilt Bakımı', value: 20, color: '#F8B500' },
    { name: 'Nail Art', value: 15, color: '#6C5CE7' },
    { name: 'Diğer', value: 5, color: '#A0E7E5' }
  ];
  
  const dailyStats = [
    { time: '09:00', appointments: 3 },
    { time: '10:00', appointments: 5 },
    { time: '11:00', appointments: 8 },
    { time: '12:00', appointments: 6 },
    { time: '13:00', appointments: 4 },
    { time: '14:00', appointments: 7 },
    { time: '15:00', appointments: 9 },
    { time: '16:00', appointments: 6 },
    { time: '17:00', appointments: 4 },
    { time: '18:00', appointments: 2 }
  ];
  const { services, addService, updateService, deleteService } = useServiceStore();
  const { staff, addStaff, updateStaff, deleteStaff } = useStaffStore();
  const { appointments } = useAppointmentStore();
  
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [showStaffForm, setShowStaffForm] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  
  const [serviceForm, setServiceForm] = useState({
    name: '',
    description: '',
    price: '',
    duration: '',
    category: ''
  });
  
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    phone: '',
    specialties: '',
    workingHours: '09:00-18:00'
  });
  
  const tabs = [
    { id: 'dashboard', title: 'Dashboard', icon: Home, color: 'from-blue-500 to-blue-600' },
    { id: 'appointments', title: 'Randevular', icon: Calendar, color: 'from-green-500 to-green-600' },
    { id: 'services', title: 'Hizmetler', icon: Briefcase, color: 'from-purple-500 to-purple-600' },
    { id: 'staff', title: 'Personel', icon: Users, color: 'from-orange-500 to-orange-600' },
    { id: 'analytics', title: 'Analytics', icon: TrendingUp, color: 'from-indigo-500 to-indigo-600' },
    { id: 'performance', title: 'Performance', icon: Activity, color: 'from-cyan-500 to-cyan-600' },
    { id: 'reports', title: 'Raporlar', icon: BarChart3, color: 'from-pink-500 to-pink-600' }
  ];
  
  const quickActions = [
    { title: 'Yeni Randevu', icon: Plus, action: () => navigate('/booking'), color: 'bg-gradient-to-r from-green-500 to-green-600' },
    { title: 'Hizmet Ekle', icon: Plus, action: () => setShowServiceForm(true), color: 'bg-gradient-to-r from-blue-500 to-blue-600' },
    { title: 'Personel Ekle', icon: Users, action: () => setShowStaffForm(true), color: 'bg-gradient-to-r from-purple-500 to-purple-600' },
    { title: 'Rapor İndir', icon: Download, action: () => toast.success('Rapor indiriliyor...'), color: 'bg-gradient-to-r from-orange-500 to-orange-600' }
  ];
  
  const handleServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const serviceData = {
      id: editingService?.id || Date.now().toString(),
      name: serviceForm.name,
      description: serviceForm.description,
      price: parseInt(serviceForm.price),
      duration: parseInt(serviceForm.duration),
      category: serviceForm.category as 'hair' | 'skin' | 'makeup' | 'nails',
      staffIds: [],
      image: `https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(`beauty salon ${serviceForm.category} service professional`)}&image_size=square`
    };
    
    if (editingService) {
      updateService(editingService.id, serviceData);
      toast.success('Hizmet güncellendi!');
    } else {
      addService(serviceData);
      toast.success('Yeni hizmet eklendi!');
    }
    
    setServiceForm({ name: '', description: '', price: '', duration: '', category: '' });
    setShowServiceForm(false);
    setEditingService(null);
  };
  
  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const staffData = {
      id: editingStaff ? editingStaff.id : Date.now().toString(),
      name: staffForm.name,
      email: staffForm.email,
      phone: staffForm.phone,
      specialization: staffForm.specialties.split(',')[0]?.trim() || 'Genel',
      title: 'Uzman',
      rating: 4.5,
      experience: '2 yıl',
      available: true,
      specialties: staffForm.specialties.split(',').map(s => s.trim()),
      workingHours: staffForm.workingHours,
      serviceIds: [],
      avatar: `https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent('professional beauty salon staff member portrait')}&image_size=square`,
      image: `https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent('professional beauty salon staff member portrait')}&image_size=square`
    };
    
    if (editingStaff) {
      updateStaff(editingStaff.id, staffData);
      toast.success('Personel bilgileri güncellendi!');
    } else {
      addStaff(staffData);
      toast.success('Yeni personel eklendi!');
    }
    
    setStaffForm({ name: '', email: '', phone: '', specialties: '', workingHours: '09:00-18:00' });
    setShowStaffForm(false);
    setEditingStaff(null);
  };
  
  const editService = (service: any) => {
    setEditingService(service);
    setServiceForm({
      name: service.name,
      description: service.description,
      price: service.price.toString(),
      duration: service.duration.toString(),
      category: service.category
    });
    setShowServiceForm(true);
  };
  
  const editStaff = (staffMember: any) => {
    setEditingStaff(staffMember);
    setStaffForm({
      name: staffMember.name,
      email: staffMember.email,
      phone: staffMember.phone,
      specialties: staffMember.specialties.join(', '),
      workingHours: staffMember.workingHours
    });
    setShowStaffForm(true);
  };
  
  const getTodayAppointments = () => {
    const today = new Date().toISOString().split('T')[0];
    return appointments.filter(apt => apt.date === today);
  };
  
  const getTotalRevenue = () => {
    return appointments.reduce((total, apt) => total + apt.totalPrice, 0);
  };
  
  // Real-time data simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData(prev => ({
        ...prev,
        activeUsers: Math.floor(Math.random() * 10) + 20,
        todayRevenue: prev.todayRevenue + Math.floor(Math.random() * 100),
        systemHealth: Math.floor(Math.random() * 5) + 95
      }));
    }, 5001);
    
    return () => clearInterval(interval);
  }, []);
  
  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Real-time Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Bugünkü Gelir</p>
                <p className="text-3xl font-bold">₺{realTimeData.todayRevenue.toLocaleString()}</p>
                <div className="flex items-center mt-2">
                  <ArrowUp className="w-4 h-4 text-green-300" />
                  <span className="text-green-300 text-sm ml-1">+12.5%</span>
                </div>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <DollarSign className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Aktif Kullanıcı</p>
                <p className="text-3xl font-bold">{realTimeData.activeUsers}</p>
                <div className="flex items-center mt-2">
                  <Activity className="w-4 h-4 text-green-300" />
                  <span className="text-green-300 text-sm ml-1">Canlı</span>
                </div>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <Users className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Bekleyen Randevu</p>
                <p className="text-3xl font-bold">{realTimeData.pendingAppointments}</p>
                <div className="flex items-center mt-2">
                  <Clock className="w-4 h-4 text-purple-300" />
                  <span className="text-purple-300 text-sm ml-1">Bugün</span>
                </div>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <Calendar className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Sistem Sağlığı</p>
                <p className="text-3xl font-bold">%{realTimeData.systemHealth}</p>
                <div className="flex items-center mt-2">
                  <Shield className="w-4 h-4 text-orange-300" />
                  <span className="text-orange-300 text-sm ml-1">Mükemmel</span>
                </div>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <Activity className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Quick Actions */}
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            <span>Hızlı İşlemler</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                onClick={action.action}
                className={`${action.color} text-white border-0 h-20 flex flex-col items-center justify-center space-y-2 hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl`}
              >
                <action.icon className="w-6 h-6" />
                <span className="text-sm font-medium">{action.title}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                <span>Gelir Trendi</span>
              </div>
              <Button variant="outline" size="sm" className="border-gray-200">
                <Download className="w-4 h-4 mr-2" />
                İndir
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: 'none', 
                    borderRadius: '12px', 
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)' 
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#8884d8" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="w-5 h-5 text-purple-500" />
              <span>Hizmet Dağılımı</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={serviceDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {serviceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: 'none', 
                    borderRadius: '12px', 
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)' 
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      
      {/* Recent Activity & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-blue-500" />
              <span>Son Aktiviteler</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {getTodayAppointments().slice(0, 5).map((appointment, index) => (
                <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{appointment.customer.name}</p>
                    <p className="text-sm text-gray-600">{appointment.services[0]?.name || 'Hizmet'} - {appointment.time}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-green-600">₺{appointment.totalPrice}</p>
                    <p className="text-xs text-gray-500">{appointment.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Bell className="w-5 h-5 text-yellow-500" />
                <span>Bildirimler</span>
              </div>
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">{notifications.length}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div key={notification.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    notification.type === 'success' ? 'bg-green-100 text-green-600' :
                    notification.type === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    {notification.type === 'success' ? <CheckCircle className="w-4 h-4" /> :
                     notification.type === 'warning' ? <AlertCircle className="w-4 h-4" /> :
                     <Bell className="w-4 h-4" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{notification.message}</p>
                    <p className="text-xs text-gray-500">{notification.time}</p>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${
                    notification.priority === 'high' ? 'bg-red-500' :
                    notification.priority === 'medium' ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`}></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
  
  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
        {/* Enhanced Header */}
        <div className="bg-white/90 backdrop-blur-md shadow-lg border-b border-gray-200/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Shield className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">Admin Panel</h1>
                    <p className="text-sm text-gray-500 font-medium">Güçlü yönetim merkezi</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <select 
                      value={dateRange} 
                      onChange={(e) => setDateRange(e.target.value)}
                      className="appearance-none bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl px-4 py-2 pr-8 text-sm font-medium shadow-sm hover:shadow-md transition-all duration-200 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    >
                      <option value="today">Bugün</option>
                      <option value="week">Bu Hafta</option>
                      <option value="month">Bu Ay</option>
                      <option value="year">Bu Yıl</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-2.5 pointer-events-none" />
                  </div>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="bg-white/80 backdrop-blur-sm border-gray-200 hover:bg-white hover:shadow-md transition-all duration-200"
                    onClick={() => {
                      setRealTimeData(prev => ({
                        ...prev,
                        activeUsers: Math.floor(Math.random() * 10) + 20,
                        todayRevenue: prev.todayRevenue + Math.floor(Math.random() * 100)
                      }));
                      toast.success('Veriler yenilendi!');
                    }}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Yenile
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Ara..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 pr-4 py-3 w-80 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent shadow-sm hover:shadow-md transition-all duration-200 text-sm"
                  />
                  <Search className="w-5 h-5 text-gray-400 absolute left-4 top-3.5" />
                  <div className="absolute right-3 top-3">
                    <kbd className="px-2 py-1 text-xs text-gray-500 bg-gray-100 rounded border">⌘K</kbd>
                  </div>
                </div>
                
                <div className="relative">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="bg-white/80 backdrop-blur-sm border-gray-200 hover:bg-white hover:shadow-md transition-all duration-200 relative"
                    onClick={() => setShowNotifications(!showNotifications)}
                  >
                    <Bell className="w-4 h-4" />
                    {notifications.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                        {notifications.length}
                      </span>
                    )}
                  </Button>
                  
                  {showNotifications && (
                    <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
                      <div className="p-4 border-b border-gray-100">
                        <h3 className="font-semibold text-gray-900">Bildirimler</h3>
                      </div>
                      <div className="p-2">
                        {notifications.map((notification) => (
                          <div key={notification.id} className="p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
                            <div className="flex items-start space-x-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                notification.type === 'success' ? 'bg-green-100 text-green-600' :
                                notification.type === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                                'bg-blue-100 text-blue-600'
                              }`}>
                                {notification.type === 'success' ? <CheckCircle className="w-4 h-4" /> :
                                 notification.type === 'warning' ? <AlertCircle className="w-4 h-4" /> :
                                 <Bell className="w-4 h-4" />}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">{notification.message}</p>
                                <p className="text-xs text-gray-500">{notification.time}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <Button 
                  variant="outline" 
                  size="sm"
                  className="bg-white/80 backdrop-blur-sm border-gray-200 hover:bg-white hover:shadow-md transition-all duration-200"
                  onClick={() => toast.success('Rapor indiriliyor...')}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Rapor
                </Button>
                
                <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
                  <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-white text-sm font-bold">A</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Admin</p>
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <p className="text-xs text-gray-500">Çevrimiçi</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Enhanced Sidebar */}
            <div className="lg:w-72">
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-bold text-gray-800">Navigasyon</CardTitle>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                      className="p-2"
                    >
                      {sidebarCollapsed ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <nav className="space-y-2 p-4">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;
                      
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id as AdminTab)}
                          className={`w-full flex items-center px-4 py-3 text-left rounded-xl transition-all duration-200 group ${
                            isActive
                              ? `bg-gradient-to-r ${tab.color} text-white shadow-lg transform scale-105`
                              : 'text-gray-700 hover:bg-gray-100 hover:shadow-md hover:scale-102'
                          }`}
                        >
                          <div className={`p-2 rounded-lg mr-3 ${
                            isActive 
                              ? 'bg-white/20' 
                              : 'bg-gray-100 group-hover:bg-gray-200'
                          }`}>
                            <Icon size={18} className={isActive ? 'text-white' : 'text-gray-600'} />
                          </div>
                          {!sidebarCollapsed && (
                            <div className="flex-1">
                              <span className="font-medium">{tab.title}</span>
                              {isActive && (
                                <div className="text-xs opacity-80 mt-1">
                                  {tab.id === 'dashboard' && 'Genel bakış'}
                                  {tab.id === 'appointments' && `${getTodayAppointments().length} bugün`}
                                  {tab.id === 'services' && `${services.length} hizmet`}
                                  {tab.id === 'staff' && `${staff.length} personel`}
                                  {tab.id === 'reports' && 'Analitik'}
                                </div>
                              )}
                            </div>
                          )}
                          {isActive && !sidebarCollapsed && (
                            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                          )}
                        </button>
                      );
                    })}
                  </nav>
                  
                  {!sidebarCollapsed && (
                    <div className="p-4 border-t border-gray-100">
                      <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl p-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <Zap className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-800 text-sm">Sistem Durumu</h4>
                            <p className="text-xs text-gray-600">Tüm sistemler çalışıyor</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">CPU</span>
                            <span className="font-medium text-green-600">%{realTimeData.systemHealth}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div 
                              className="bg-gradient-to-r from-green-500 to-green-600 h-1.5 rounded-full transition-all duration-500" 
                              style={{ width: `${realTimeData.systemHealth}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            
            {/* Main Content */}
            <div className="flex-1">
              {/* Dashboard */}
              {activeTab === 'dashboard' && renderDashboard()}
              
              {/* Randevular */}
              {activeTab === 'appointments' && (
                <div className="space-y-8">
                  <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    <div>
                      <h2 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                        Randevu Yönetimi
                      </h2>
                      <p className="text-gray-600 mt-1">Tüm randevuları görüntüleyin ve yönetin</p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <input
                          type="text"
                          placeholder="Randevu ara..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
                        />
                      </div>
                      
                      <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                        <Plus className="h-4 w-4 mr-2" />
                        Yeni Randevu
                      </Button>
                    </div>
                  </div>

                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-blue-600 text-sm font-medium">Toplam Randevu</p>
                            <p className="text-2xl font-bold text-blue-800">{appointments.length}</p>
                          </div>
                          <Calendar className="h-8 w-8 text-blue-600" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-green-600 text-sm font-medium">Onaylanan</p>
                            <p className="text-2xl font-bold text-green-800">
                              {appointments.filter(a => a.status === 'confirmed').length}
                            </p>
                          </div>
                          <CheckCircle className="h-8 w-8 text-green-600" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-50 to-yellow-100">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-yellow-600 text-sm font-medium">Bekleyen</p>
                            <p className="text-2xl font-bold text-yellow-800">
                              {appointments.filter(a => a.status === 'pending').length}
                            </p>
                          </div>
                          <AlertCircle className="h-8 w-8 text-yellow-600" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-red-100">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-red-600 text-sm font-medium">İptal Edilen</p>
                            <p className="text-2xl font-bold text-red-800">
                              {appointments.filter(a => a.status === 'cancelled').length}
                            </p>
                          </div>
                          <XCircle className="h-8 w-8 text-red-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Appointments Table */}
                  <Card className="border-0 shadow-xl">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-xl font-bold text-gray-800">Randevu Listesi</CardTitle>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm">
                            <Filter className="h-4 w-4 mr-2" />
                            Filtrele
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4 mr-2" />
                            Dışa Aktar
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {appointments.filter(apt => 
                          apt.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          apt.services.some(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()))
                        ).map((appointment) => (
                          <div key={appointment.id} className="flex items-center justify-between p-6 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl hover:shadow-lg transition-all duration-300 border border-gray-100">
                            <div className="flex items-center space-x-6">
                              <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                                {appointment.customer.name.charAt(0)}
                              </div>
                              <div>
                                <h3 className="font-bold text-gray-800 text-lg">{appointment.customer.name}</h3>
                                <p className="text-gray-600 font-medium">
                                  {appointment.services.map(s => s.name).join(', ')}
                                </p>
                                <div className="flex items-center space-x-4 mt-2">
                                  <div className="flex items-center text-gray-500">
                                    <Calendar className="h-4 w-4 mr-1" />
                                    <span className="text-sm">{appointment.date}</span>
                                  </div>
                                  <div className="flex items-center text-gray-500">
                                    <Clock className="h-4 w-4 mr-1" />
                                    <span className="text-sm">{appointment.time}</span>
                                  </div>
                                  <div className="flex items-center text-gray-500">
                                    <Phone className="h-4 w-4 mr-1" />
                                    <span className="text-sm">{appointment.customer.phone}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-4">
                              <div className="text-right">
                                <p className="text-2xl font-bold text-gray-800">{appointment.totalPrice}₺</p>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                  appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {appointment.status === 'confirmed' ? 'Onaylandı' :
                                   appointment.status === 'pending' ? 'Bekliyor' : 'İptal'}
                                </span>
                              </div>
                              
                              <div className="flex items-center space-x-2">
                                <Button variant="outline" size="sm" className="hover:bg-blue-50 hover:border-blue-300">
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button variant="outline" size="sm" className="hover:bg-green-50 hover:border-green-300">
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="outline" size="sm" className="hover:bg-red-50 hover:border-red-300">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {appointments.length === 0 && (
                        <div className="text-center py-12">
                          <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500 text-lg">Henüz randevu bulunmuyor</p>
                          <p className="text-gray-400">İlk randevuyu oluşturmak için yukarıdaki butonu kullanın</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
              
              {/* Hizmetler */}
              {activeTab === 'services' && (
                <div className="space-y-8">
                  <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    <div>
                      <h2 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                        Hizmet Yönetimi
                      </h2>
                      <p className="text-gray-600 mt-1">Salon hizmetlerinizi yönetin ve düzenleyin</p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <input
                          type="text"
                          placeholder="Hizmet ara..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-200"
                        />
                      </div>
                      
                      <Button 
                        onClick={() => setShowServiceForm(true)}
                        className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Yeni Hizmet
                      </Button>
                    </div>
                  </div>

                  {/* Service Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-purple-600 text-sm font-medium">Toplam Hizmet</p>
                            <p className="text-2xl font-bold text-purple-800">{services.length}</p>
                          </div>
                          <Zap className="h-8 w-8 text-purple-600" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-50 to-emerald-100">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-emerald-600 text-sm font-medium">Ortalama Fiyat</p>
                            <p className="text-2xl font-bold text-emerald-800">
                              ₺{Math.round(services.reduce((sum, s) => sum + s.price, 0) / services.length || 0)}
                            </p>
                          </div>
                          <DollarSign className="h-8 w-8 text-emerald-600" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-blue-600 text-sm font-medium">Ortalama Süre</p>
                            <p className="text-2xl font-bold text-blue-800">
                              {Math.round(services.reduce((sum, s) => sum + s.duration, 0) / services.length || 0)}dk
                            </p>
                          </div>
                          <Clock className="h-8 w-8 text-blue-600" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-orange-600 text-sm font-medium">En Popüler</p>
                            <p className="text-lg font-bold text-orange-800">Saç Kesimi</p>
                          </div>
                          <Star className="h-8 w-8 text-orange-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {showServiceForm && (
                    <Card>
                      <CardHeader>
                        <CardTitle>{editingService ? 'Hizmet Düzenle' : 'Yeni Hizmet Ekle'}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleServiceSubmit} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium mb-2">Hizmet Adı</label>
                              <input
                                type="text"
                                value={serviceForm.name}
                                onChange={(e) => setServiceForm({...serviceForm, name: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">Kategori</label>
                              <select
                                value={serviceForm.category}
                                onChange={(e) => setServiceForm({...serviceForm, category: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                required
                              >
                                <option value="">Kategori Seçin</option>
                                <option value="Saç">Saç</option>
                                <option value="Cilt">Cilt</option>
                                <option value="Makyaj">Makyaj</option>
                                <option value="Nail Art">Nail Art</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">Fiyat (₺)</label>
                              <input
                                type="number"
                                value={serviceForm.price}
                                onChange={(e) => setServiceForm({...serviceForm, price: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">Süre (dakika)</label>
                              <input
                                type="number"
                                value={serviceForm.duration}
                                onChange={(e) => setServiceForm({...serviceForm, duration: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Açıklama</label>
                            <textarea
                              value={serviceForm.description}
                              onChange={(e) => setServiceForm({...serviceForm, description: e.target.value})}
                              rows={3}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                              required
                            />
                          </div>
                          <div className="flex gap-4">
                            <Button type="submit">
                              {editingService ? 'Güncelle' : 'Ekle'}
                            </Button>
                            <Button 
                              type="button" 
                              variant="outline" 
                              onClick={() => {
                                setShowServiceForm(false);
                                setEditingService(null);
                                setServiceForm({ name: '', description: '', price: '', duration: '', category: '' });
                              }}
                            >
                              İptal
                            </Button>
                          </div>
                        </form>
                      </CardContent>
                    </Card>
                  )}
                  
                  {/* Services Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {services.filter(service => 
                      service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      service.description.toLowerCase().includes(searchTerm.toLowerCase())
                    ).map((service) => (
                      <Card key={service.id} className="border-0 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden">
                        <div className="relative">
                          <img
                            src={service.image || `https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=beauty salon ${service.name.toLowerCase()} service professional&image_size=landscape_4_3`}
                            alt={service.name}
                            className="w-full h-56 object-cover"
                          />
                          <div className="absolute top-4 right-4">
                            <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-gray-800">
                              {service.duration} dk
                            </span>
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
                            <h3 className="text-xl font-bold text-white mb-2">{service.name}</h3>
                            <p className="text-white/90 text-sm line-clamp-2">{service.description}</p>
                          </div>
                        </div>
                        
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-2">
                              <span className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                                ₺{service.price}
                              </span>
                            </div>
                            <div className="flex items-center space-x-1">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              ))}
                              <span className="text-sm text-gray-500 ml-1">(4.8)</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                              <Users className="h-4 w-4" />
                              <span>24 randevu bu ay</span>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
                                onClick={() => editService(service)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="hover:bg-red-50 hover:border-red-300 transition-all duration-200"
                                onClick={() => {
                                  if (window.confirm('Bu hizmeti silmek istediğinizden emin misiniz?')) {
                                    deleteService(service.id);
                                    toast.success('Hizmet başarıyla silindi!');
                                  }
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  
                  {services.filter(service => 
                    service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    service.description.toLowerCase().includes(searchTerm.toLowerCase())
                  ).length === 0 && (
                    <div className="text-center py-16">
                      <Zap className="h-20 w-20 text-gray-300 mx-auto mb-6" />
                      <h3 className="text-xl font-semibold text-gray-600 mb-2">Henüz hizmet bulunmuyor</h3>
                      <p className="text-gray-400 mb-6">İlk hizmetinizi oluşturmak için yukarıdaki butonu kullanın</p>
                      <Button 
                        onClick={() => setShowServiceForm(true)}
                        className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        İlk Hizmeti Ekle
                      </Button>
                    </div>
                  )}
                </div>
              )}
              
              {/* Personel */}
              {activeTab === 'staff' && (
                <div className="space-y-6">
                  {/* Header with Search and Actions */}
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div>
                        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Personel Yönetimi</h2>
                        <p className="text-gray-600 mt-1">Ekibinizi yönetin ve performanslarını takip edin</p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <input
                            type="text"
                            placeholder="Personel ara..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent w-full sm:w-64"
                          />
                        </div>
                        <Button 
                          onClick={() => setShowStaffForm(true)}
                          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg hover:shadow-xl transition-all duration-300"
                        >
                          <Plus size={20} className="mr-2" />
                          Yeni Personel
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Staff Statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-blue-600 text-sm font-medium">Toplam Personel</p>
                            <p className="text-3xl font-bold text-blue-700">{staff.length}</p>
                          </div>
                          <div className="bg-blue-500 p-3 rounded-full">
                            <Users className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-green-600 text-sm font-medium">Aktif Personel</p>
                            <p className="text-3xl font-bold text-green-700">{staff.length}</p>
                          </div>
                          <div className="bg-green-500 p-3 rounded-full">
                            <CheckCircle className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-lg transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-purple-600 text-sm font-medium">Ortalama Deneyim</p>
                            <p className="text-3xl font-bold text-purple-700">3.5 Yıl</p>
                          </div>
                          <div className="bg-purple-500 p-3 rounded-full">
                            <TrendingUp className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-lg transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-orange-600 text-sm font-medium">En Popüler</p>
                            <p className="text-lg font-bold text-orange-700">{staff[0]?.name || 'N/A'}</p>
                          </div>
                          <div className="bg-orange-500 p-3 rounded-full">
                            <Star className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {showStaffForm && (
                    <Card>
                      <CardHeader>
                        <CardTitle>{editingStaff ? 'Personel Düzenle' : 'Yeni Personel Ekle'}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleStaffSubmit} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium mb-2">Ad Soyad</label>
                              <input
                                type="text"
                                value={staffForm.name}
                                onChange={(e) => setStaffForm({...staffForm, name: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">E-posta</label>
                              <input
                                type="email"
                                value={staffForm.email}
                                onChange={(e) => setStaffForm({...staffForm, email: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">Telefon</label>
                              <input
                                type="tel"
                                value={staffForm.phone}
                                onChange={(e) => setStaffForm({...staffForm, phone: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">Çalışma Saatleri</label>
                              <input
                                type="text"
                                value={staffForm.workingHours}
                                onChange={(e) => setStaffForm({...staffForm, workingHours: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                placeholder="09:00-18:00"
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Uzmanlık Alanları (virgülle ayırın)</label>
                            <input
                              type="text"
                              value={staffForm.specialties}
                              onChange={(e) => setStaffForm({...staffForm, specialties: e.target.value})}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                              placeholder="Saç kesimi, Boyama, Makyaj"
                              required
                            />
                          </div>
                          <div className="flex gap-4">
                            <Button type="submit">
                              {editingStaff ? 'Güncelle' : 'Ekle'}
                            </Button>
                            <Button 
                              type="button" 
                              variant="outline" 
                              onClick={() => {
                                setShowStaffForm(false);
                                setEditingStaff(null);
                                setStaffForm({ name: '', email: '', phone: '', specialties: '', workingHours: '09:00-18:00' });
                              }}
                            >
                              İptal
                            </Button>
                          </div>
                        </form>
                      </CardContent>
                    </Card>
                  )}
                  
                  {/* Staff List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {staff.filter(member => 
                      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      member.specialties.some(specialty => specialty.toLowerCase().includes(searchTerm.toLowerCase()))
                    ).map((member) => (
                      <Card key={member.id} className="group hover:shadow-xl transition-all duration-300 border-0 bg-gradient-to-br from-white to-gray-50">
                        <CardContent className="p-6">
                          {/* Staff Avatar and Header */}
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                {member.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <h3 className="font-bold text-lg text-gray-800">{member.name}</h3>
                                <div className="flex items-center space-x-1">
                                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                                  <span className="text-sm text-gray-600">4.8 (24 değerlendirme)</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={() => editStaff(member)}
                                className="h-8 w-8 p-0 hover:bg-blue-50 hover:border-blue-300"
                              >
                                <Edit className="h-4 w-4 text-blue-600" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={() => {
                                  deleteStaff(member.id);
                                  toast.success('Personel silindi!');
                                }}
                                className="h-8 w-8 p-0 hover:bg-red-50 hover:border-red-300"
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            </div>
                          </div>

                          {/* Contact Information */}
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Mail className="h-4 w-4" />
                              <span>{member.email}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Phone className="h-4 w-4" />
                              <span>{member.phone}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Clock className="h-4 w-4" />
                              <span>Çalışma: {member.workingHours}</span>
                            </div>
                          </div>

                          {/* Specialties */}
                          <div className="mb-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">Uzmanlık Alanları:</p>
                            <div className="flex flex-wrap gap-1">
                              {member.specialties.map((specialty, index) => (
                                <span 
                                  key={index} 
                                  className="text-xs bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 px-2 py-1 rounded-full border border-purple-200"
                                >
                                  {specialty}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Performance Metrics */}
                          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
                            <div className="text-center">
                              <p className="text-lg font-bold text-green-600">28</p>
                              <p className="text-xs text-gray-500">Bu Ay Randevu</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold text-blue-600">₺12,450</p>
                              <p className="text-xs text-gray-500">Aylık Gelir</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* No Staff Found */}
                  {staff.filter(member => 
                    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    member.specialties.some(specialty => specialty.toLowerCase().includes(searchTerm.toLowerCase()))
                  ).length === 0 && (
                    <div className="text-center py-16">
                      <Users className="h-20 w-20 text-gray-300 mx-auto mb-6" />
                      <h3 className="text-xl font-semibold text-gray-600 mb-2">Personel bulunamadı</h3>
                      <p className="text-gray-400 mb-6">Arama kriterlerinize uygun personel bulunamadı</p>
                      <Button 
                        onClick={() => setSearchTerm('')}
                        variant="outline"
                        className="mr-3"
                      >
                        Aramayı Temizle
                      </Button>
                      <Button 
                        onClick={() => setShowStaffForm(true)}
                        className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Yeni Personel Ekle
                      </Button>
                    </div>
                  )}
                </div>
              )}
              
              {/* Analytics Dashboard */}
              {activeTab === 'analytics' && (
                <div className="space-y-6">
                  <AnalyticsDashboard />
                </div>
              )}
              
              {/* Performance Dashboard */}
              {activeTab === 'performance' && (
                <div className="space-y-6">
                  <PerformanceDashboard />
                </div>
              )}
              
              {/* Raporlar */}
              {activeTab === 'reports' && (
                <div className="space-y-6">
                  {/* Reports Header */}
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div>
                        <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Raporlar ve Analizler</h2>
                        <p className="text-gray-600 mt-1">Detaylı iş analitiği ve performans raporları</p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <select 
                          value={dateRange}
                          onChange={(e) => setDateRange(e.target.value)}
                          className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                          <option value="today">Bugün</option>
                          <option value="week">Bu Hafta</option>
                          <option value="month">Bu Ay</option>
                          <option value="year">Bu Yıl</option>
                        </select>
                        <Button className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600">
                          <Download className="h-4 w-4 mr-2" />
                          Rapor İndir
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Advanced Analytics Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 hover:shadow-lg transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-emerald-600 text-sm font-medium">Toplam Gelir</p>
                            <p className="text-3xl font-bold text-emerald-700">{getTotalRevenue().toLocaleString()}₺</p>
                            <div className="flex items-center mt-2">
                              <ArrowUp className="h-4 w-4 text-emerald-500" />
                              <span className="text-sm text-emerald-600 ml-1">+12.5% bu ay</span>
                            </div>
                          </div>
                          <div className="bg-emerald-500 p-3 rounded-full">
                            <DollarSign className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-blue-600 text-sm font-medium">Toplam Randevu</p>
                            <p className="text-3xl font-bold text-blue-700">{appointments.length}</p>
                            <div className="flex items-center mt-2">
                              <ArrowUp className="h-4 w-4 text-blue-500" />
                              <span className="text-sm text-blue-600 ml-1">+8.2% bu ay</span>
                            </div>
                          </div>
                          <div className="bg-blue-500 p-3 rounded-full">
                            <Calendar className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-lg transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-purple-600 text-sm font-medium">Müşteri Memnuniyeti</p>
                            <p className="text-3xl font-bold text-purple-700">4.8</p>
                            <div className="flex items-center mt-2">
                              <Star className="h-4 w-4 text-yellow-400 fill-current" />
                              <span className="text-sm text-purple-600 ml-1">156 değerlendirme</span>
                            </div>
                          </div>
                          <div className="bg-purple-500 p-3 rounded-full">
                            <Heart className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-lg transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-orange-600 text-sm font-medium">Ortalama Hizmet Süresi</p>
                            <p className="text-3xl font-bold text-orange-700">85dk</p>
                            <div className="flex items-center mt-2">
                              <Clock className="h-4 w-4 text-orange-500" />
                              <span className="text-sm text-orange-600 ml-1">Optimum seviye</span>
                            </div>
                          </div>
                          <div className="bg-orange-500 p-3 rounded-full">
                            <Activity className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Advanced Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Revenue Trend Chart */}
                    <Card className="col-span-1">
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span>Gelir Trendi</span>
                          <div className="flex items-center space-x-2">
                            <TrendingUp className="h-5 w-5 text-green-500" />
                            <span className="text-sm text-green-600 font-medium">+15.3%</span>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <AreaChart data={revenueData}>
                            <defs>
                              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="name" stroke="#6b7280" />
                            <YAxis stroke="#6b7280" />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'white', 
                                border: '1px solid #e5e7eb', 
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                              }} 
                            />
                            <Area 
                              type="monotone" 
                              dataKey="revenue" 
                              stroke="#10B981" 
                              strokeWidth={3}
                              fill="url(#revenueGradient)" 
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>

                    {/* Service Distribution */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Hizmet Dağılımı</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={serviceDistribution}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={120}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {serviceDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'white', 
                                border: '1px solid #e5e7eb', 
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                              }} 
                            />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Performance Tables */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Top Services */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span>En Popüler Hizmetler</span>
                          <Award className="h-5 w-5 text-yellow-500" />
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {services.slice(0, 5).map((service, index) => (
                            <div key={service.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                              <div className="flex items-center space-x-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                                  index === 0 ? 'bg-yellow-500' : 
                                  index === 1 ? 'bg-gray-400' : 
                                  index === 2 ? 'bg-orange-500' : 'bg-blue-500'
                                }`}>
                                  {index + 1}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-800">{service.name}</p>
                                  <p className="text-sm text-gray-500">{service.duration} dakika</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-gray-800">{service.price}₺</p>
                                <p className="text-sm text-green-600">+{Math.floor(Math.random() * 20 + 5)}%</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Top Staff Performance */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span>Personel Performansı</span>
                          <Target className="h-5 w-5 text-blue-500" />
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {staff.slice(0, 5).map((member, index) => (
                            <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold">
                                  {member.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-800">{member.name}</p>
                                  <div className="flex items-center space-x-1">
                                    <Star className="h-3 w-3 text-yellow-400 fill-current" />
                                    <span className="text-sm text-gray-500">4.{Math.floor(Math.random() * 9 + 1)}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-gray-800">{Math.floor(Math.random() * 30 + 15)} randevu</p>
                                <p className="text-sm text-green-600">₺{(Math.random() * 10000 + 5000).toFixed(0)}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Admin;