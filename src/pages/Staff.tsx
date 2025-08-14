import React, { useState, useEffect } from 'react';
import { 
  Calendar, Clock, User, Bell, Settings, CheckCircle, XCircle, 
  TrendingUp, Award, Star, Target, BarChart3, PieChart,
  Users, DollarSign, Activity, Filter, Search, Download,
  ChevronDown, Eye, Edit, Trash2, Plus, RefreshCw,
  MapPin, Phone, Mail, Calendar as CalendarIcon,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useStaffStore } from '@/store/staffStore';
import { toast } from 'sonner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell } from 'recharts';

type StaffTab = 'dashboard' | 'appointments' | 'schedule' | 'performance' | 'customers' | 'notifications' | 'profile';

const Staff: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<StaffTab>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [dateRange, setDateRange] = useState('week');
  
  // Personel erişim kontrolü
  useEffect(() => {
    const staffToken = localStorage.getItem('staff_token');
    if (!staffToken) {
      toast.error('Bu sayfaya erişim için personel girişi gereklidir!');
      navigate('/staff-login');
    }
  }, [navigate]);

  // Mock performance data
  const performanceData = [
    { month: 'Oca', appointments: 45, revenue: 12500, rating: 4.8 },
    { month: 'Şub', appointments: 52, revenue: 14200, rating: 4.9 },
    { month: 'Mar', appointments: 48, revenue: 13100, rating: 4.7 },
    { month: 'Nis', appointments: 61, revenue: 16800, rating: 4.9 },
    { month: 'May', appointments: 58, revenue: 15900, rating: 4.8 },
    { month: 'Haz', appointments: 65, revenue: 17500, rating: 4.9 }
  ];

  const serviceDistribution = [
    { name: 'Saç Kesimi', value: 35, color: '#8B5CF6' },
    { name: 'Saç Boyama', value: 25, color: '#EC4899' },
    { name: 'Saç Bakımı', value: 20, color: '#06B6D4' },
    { name: 'Makyaj', value: 15, color: '#F59E0B' },
    { name: 'Diğer', value: 5, color: '#10B981' }
  ];

  const weeklyStats = [
    { day: 'Pzt', appointments: 8, revenue: 2100 },
    { day: 'Sal', appointments: 12, revenue: 3200 },
    { day: 'Çar', appointments: 10, revenue: 2800 },
    { day: 'Per', appointments: 15, revenue: 4100 },
    { day: 'Cum', appointments: 18, revenue: 4800 },
    { day: 'Cmt', appointments: 14, revenue: 3700 },
    { day: 'Paz', appointments: 6, revenue: 1500 }
  ];

  const recentCustomers = [
    { id: '1', name: 'Elif Demir', lastVisit: '2024-01-15', totalSpent: 850, visits: 5, rating: 5 },
    { id: '2', name: 'Zeynep Kaya', lastVisit: '2024-01-14', totalSpent: 1200, visits: 8, rating: 5 },
    { id: '3', name: 'Ayşe Yılmaz', lastVisit: '2024-01-13', totalSpent: 650, visits: 3, rating: 4 },
    { id: '4', name: 'Fatma Özkan', lastVisit: '2024-01-12', totalSpent: 950, visits: 6, rating: 5 }
  ];
  const { appointments, updateAppointmentStatus } = useAppointmentStore();
  const { staff } = useStaffStore();
  
  // Mock current staff member (in real app, this would come from auth)
  const currentStaff = staff[0] || {
    id: '1',
    name: 'Ayşe Yılmaz',
    email: 'ayse@zbeauty.com',
    phone: '+90 555 123 4567',
    specialization: 'Saç Uzmanı',
    title: 'Kıdemli Uzman',
    rating: 4.8,
    experience: '5 yıl',
    available: true,
    specialties: ['Saç Kesimi', 'Saç Boyama', 'Saç Bakımı'],
    workingHours: '09:00-18:00',
    serviceIds: [],
    avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20beauty%20salon%20staff%20member%20portrait&image_size=square'
  };
  
  const tabs = [
    { id: 'dashboard', title: 'Dashboard', icon: BarChart3 },
    { id: 'appointments', title: 'Randevularım', icon: Calendar },
    { id: 'schedule', title: 'Çalışma Takvimi', icon: Clock },
    { id: 'performance', title: 'Performans', icon: TrendingUp },
    { id: 'customers', title: 'Müşterilerim', icon: Users },
    { id: 'notifications', title: 'Bildirimler', icon: Bell },
    { id: 'profile', title: 'Profil', icon: User }
  ];
  
  // Filter appointments for current staff
  const myAppointments = appointments.filter(apt => apt.staff.id === currentStaff.id);
  
  const todayAppointments = myAppointments.filter(apt => {
    const today = new Date().toISOString().split('T')[0];
    return apt.date === today;
  });
  
  const upcomingAppointments = myAppointments.filter(apt => {
    const appointmentDate = new Date(apt.date);
    const today = new Date();
    return appointmentDate >= today;
  });
  
  const handleAppointmentAction = (appointmentId: string, action: 'confirm' | 'cancel') => {
    const status = action === 'confirm' ? 'confirmed' : 'cancelled';
    updateAppointmentStatus(appointmentId, status);
    toast.success(`Randevu ${action === 'confirm' ? 'onaylandı' : 'iptal edildi'}!`);
  };
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Onaylandı';
      case 'pending':
        return 'Beklemede';
      case 'cancelled':
        return 'İptal Edildi';
      default:
        return status;
    }
  };
  
  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="relative bg-gradient-to-br from-purple-600 via-purple-700 to-pink-600 text-white overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-transparent"></div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
              <div className="flex items-center space-x-6">
                <div className="relative">
                  <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-full overflow-hidden ring-4 ring-white/20 shadow-xl">
                    <img 
                      src={currentStaff.avatar} 
                      alt={currentStaff.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white ${
                    currentStaff.available ? 'bg-green-500' : 'bg-red-500'
                  }`}></div>
                </div>
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold">{currentStaff.name}</h1>
                  <p className="text-purple-100 mt-1 text-sm lg:text-base">{currentStaff.title}</p>
                  <div className="flex flex-wrap items-center mt-2 gap-3 text-sm">
                    <div className="flex items-center bg-white/10 px-2 py-1 rounded-full">
                      <Star className="w-4 h-4 mr-1 text-yellow-400" />
                      <span>{currentStaff.rating}</span>
                    </div>
                    <div className="flex items-center bg-white/10 px-2 py-1 rounded-full">
                      <Award className="w-4 h-4 mr-1" />
                      <span>{currentStaff.experience}</span>
                    </div>
                    <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      currentStaff.available 
                        ? 'bg-green-500/20 text-green-100 border border-green-400/30' 
                        : 'bg-red-500/20 text-red-100 border border-red-400/30'
                    }`}>
                      <Activity className="w-3 h-3 mr-1" />
                      {currentStaff.available ? 'Aktif' : 'Meşgul'}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-3 border border-white/20">
                  <div className="text-xs text-purple-100">Bu Ay Randevu</div>
                  <div className="text-xl font-bold">58</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-3 border border-white/20">
                  <div className="text-xs text-purple-100">Aylık Gelir</div>
                  <div className="text-xl font-bold">₺15,900</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-3 border border-white/20">
                  <div className="text-xs text-purple-100">Müşteri Puanı</div>
                  <div className="text-xl font-bold">4.8/5</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <div className="lg:w-72">
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                <CardContent className="p-0">
                  <nav className="space-y-1 p-2">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;
                      
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id as StaffTab)}
                          className={`w-full flex items-center px-4 py-3 text-left transition-all duration-200 rounded-lg group ${
                            isActive
                              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg transform scale-[1.02]'
                              : 'text-gray-700 hover:bg-purple-50 hover:text-purple-700 hover:transform hover:scale-[1.01]'
                          }`}
                        >
                          <Icon size={20} className={`mr-3 transition-transform duration-200 ${
                            isActive ? 'text-white' : 'text-gray-500 group-hover:text-purple-600'
                          }`} />
                          <span className="font-medium">{tab.title}</span>
                          {isActive && (
                            <div className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse"></div>
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </CardContent>
              </Card>
              
              {/* Quick Stats */}
              <Card className="mt-6 bg-gradient-to-br from-purple-50 to-pink-50 border-0 shadow-xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <Target className="w-5 h-5 mr-2 text-purple-600" />
                    Bugünkü Performans
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                          <Calendar className="w-4 h-4 text-blue-600" />
                        </div>
                        <span className="text-sm font-medium text-gray-700">Toplam Randevu</span>
                      </div>
                      <span className="font-bold text-lg text-gray-900">{todayAppointments.length}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </div>
                        <span className="text-sm font-medium text-gray-700">Onaylanan</span>
                      </div>
                      <span className="font-bold text-lg text-green-600">
                        {todayAppointments.filter(apt => apt.status === 'confirmed').length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                          <Clock className="w-4 h-4 text-yellow-600" />
                        </div>
                        <span className="text-sm font-medium text-gray-700">Bekleyen</span>
                      </div>
                      <span className="font-bold text-lg text-yellow-600">
                        {todayAppointments.filter(apt => apt.status === 'pending').length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white rounded-lg shadow-sm">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                          <DollarSign className="w-4 h-4 text-purple-600" />
                        </div>
                        <span className="text-sm font-medium text-gray-700">Bugünkü Gelir</span>
                      </div>
                      <span className="font-bold text-lg text-purple-600">₺2,100</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Quick Actions */}
              <Card className="mt-6 bg-gradient-to-br from-gray-50 to-gray-100 border-0 shadow-xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <Settings className="w-5 h-5 mr-2 text-gray-600" />
                    Hızlı İşlemler
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Button className="w-full justify-start bg-white hover:bg-gray-50 text-gray-700 border border-gray-200" variant="outline">
                      <Plus className="w-4 h-4 mr-2" />
                      Yeni Randevu
                    </Button>
                    <Button className="w-full justify-start bg-white hover:bg-gray-50 text-gray-700 border border-gray-200" variant="outline">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Takvimi Güncelle
                    </Button>
                    <Button className="w-full justify-start bg-white hover:bg-gray-50 text-gray-700 border border-gray-200" variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Rapor İndir
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Main Content */}
            <div className="flex-1">
              {/* Dashboard */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      Dashboard
                    </h2>
                    <div className="flex items-center space-x-3">
                      <select 
                        value={dateRange} 
                        onChange={(e) => setDateRange(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <option value="week">Bu Hafta</option>
                        <option value="month">Bu Ay</option>
                        <option value="quarter">Bu Çeyrek</option>
                      </select>
                      <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                        <Download className="w-4 h-4 mr-2" />
                        Rapor İndir
                      </Button>
                    </div>
                  </div>

                  {/* KPI Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:transform hover:scale-105">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-blue-600 mb-1">Bu Hafta Randevu</p>
                            <p className="text-3xl font-bold text-blue-900">83</p>
                            <p className="text-xs text-blue-600 mt-1">↗ %12 artış</p>
                          </div>
                          <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                            <Calendar className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-green-50 to-green-100 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:transform hover:scale-105">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-green-600 mb-1">Haftalık Gelir</p>
                            <p className="text-3xl font-bold text-green-900">₺22,300</p>
                            <p className="text-xs text-green-600 mt-1">↗ %8 artış</p>
                          </div>
                          <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:transform hover:scale-105">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-purple-600 mb-1">Müşteri Puanı</p>
                            <p className="text-3xl font-bold text-purple-900">4.9</p>
                            <p className="text-xs text-purple-600 mt-1">↗ %2 artış</p>
                          </div>
                          <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                            <Star className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:transform hover:scale-105">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-orange-600 mb-1">Aktif Müşteri</p>
                            <p className="text-3xl font-bold text-orange-900">156</p>
                            <p className="text-xs text-orange-600 mt-1">↗ %15 artış</p>
                          </div>
                          <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                            <Users className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Charts Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Weekly Performance Chart */}
                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
                          Haftalık Performans
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={weeklyStats}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="day" stroke="#666" />
                            <YAxis stroke="#666" />
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                                border: 'none', 
                                borderRadius: '8px', 
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
                              }} 
                            />
                            <Bar dataKey="appointments" fill="url(#appointmentGradient)" radius={[4, 4, 0, 0]} />
                            <defs>
                              <linearGradient id="appointmentGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.9}/>
                                <stop offset="95%" stopColor="#EC4899" stopOpacity={0.7}/>
                              </linearGradient>
                            </defs>
                          </BarChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>

                    {/* Service Distribution */}
                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <PieChart className="w-5 h-5 mr-2 text-purple-600" />
                          Hizmet Dağılımı
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                          <RechartsPieChart>
                            <Pie
                              data={serviceDistribution}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={100}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {serviceDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                                border: 'none', 
                                borderRadius: '8px', 
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
                              }} 
                            />
                          </RechartsPieChart>
                        </ResponsiveContainer>
                        <div className="mt-4 grid grid-cols-2 gap-2">
                          {serviceDistribution.map((item, index) => (
                            <div key={index} className="flex items-center">
                              <div 
                                className="w-3 h-3 rounded-full mr-2" 
                                style={{ backgroundColor: item.color }}
                              ></div>
                              <span className="text-xs text-gray-600">{item.name}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Recent Activity */}
                  <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Activity className="w-5 h-5 mr-2 text-purple-600" />
                        Son Aktiviteler
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {[
                          { time: '10:30', action: 'Yeni randevu onaylandı', customer: 'Elif Demir', type: 'success' },
                          { time: '09:15', action: 'Randevu tamamlandı', customer: 'Zeynep Kaya', type: 'completed' },
                          { time: '08:45', action: 'Müşteri puanı güncellendi', customer: 'Ayşe Yılmaz', type: 'rating' },
                          { time: '08:30', action: 'Yeni müşteri kaydı', customer: 'Fatma Özkan', type: 'new' }
                        ].map((activity, index) => (
                          <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <div className={`w-3 h-3 rounded-full mr-3 ${
                              activity.type === 'success' ? 'bg-green-500' :
                              activity.type === 'completed' ? 'bg-blue-500' :
                              activity.type === 'rating' ? 'bg-yellow-500' : 'bg-purple-500'
                            }`}></div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                              <p className="text-xs text-gray-500">{activity.customer}</p>
                            </div>
                            <span className="text-xs text-gray-400">{activity.time}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Randevularım */}
              {activeTab === 'appointments' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      Randevularım
                    </h2>
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                          type="text"
                          placeholder="Randevu ara..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>
                      <select 
                        value={filterStatus} 
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="all">Tüm Randevular</option>
                        <option value="confirmed">Onaylanmış</option>
                        <option value="pending">Beklemede</option>
                        <option value="completed">Tamamlanmış</option>
                      </select>
                      <Button className="bg-gradient-to-r from-purple-500 to-pink-500">
                        <Plus className="w-4 h-4 mr-2" />
                        Yeni Randevu
                      </Button>
                    </div>
                  </div>

                  {/* Appointment Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-0 shadow-xl">
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Calendar className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-2xl font-bold text-blue-900">24</p>
                        <p className="text-sm text-blue-600">Bu Hafta</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-green-50 to-green-100 border-0 shadow-xl">
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                          <CheckCircle className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-2xl font-bold text-green-900">18</p>
                        <p className="text-sm text-green-600">Tamamlanan</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-0 shadow-xl">
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Clock className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-2xl font-bold text-yellow-900">4</p>
                        <p className="text-sm text-yellow-600">Beklemede</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-0 shadow-xl">
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                          <DollarSign className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-2xl font-bold text-purple-900">₺3,450</p>
                        <p className="text-sm text-purple-600">Bu Hafta Gelir</p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {/* Calendar View Toggle */}
                  <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center">
                          <Calendar className="w-5 h-5 mr-2 text-purple-600" />
                          Randevu Takvimi
                        </CardTitle>
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm">
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <span className="text-sm font-medium px-3">Aralık 2024</span>
                          <Button variant="outline" size="sm">
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-7 gap-2 mb-4">
                        {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((day) => (
                          <div key={day} className="text-center text-sm font-medium text-gray-600 py-2">
                            {day}
                          </div>
                        ))}
                        {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                          <div key={day} className="text-center p-2 hover:bg-purple-50 rounded-lg cursor-pointer transition-colors">
                            <span className="text-sm">{day}</span>
                            {day === 15 && (
                              <div className="w-2 h-2 bg-purple-500 rounded-full mx-auto mt-1"></div>
                            )}
                            {day === 18 && (
                              <div className="w-2 h-2 bg-green-500 rounded-full mx-auto mt-1"></div>
                            )}
                            {day === 22 && (
                              <div className="w-2 h-2 bg-yellow-500 rounded-full mx-auto mt-1"></div>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Today's Appointments */}
                  <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Clock className="w-5 h-5 mr-2 text-purple-600" />
                        Bugünkü Randevular
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {todayAppointments.length === 0 ? (
                        <div className="text-center py-8">
                          <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
                          <p className="text-gray-500">Bugün için randevunuz bulunmuyor.</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {todayAppointments.map((appointment) => (
                            <div key={appointment.id} className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6 hover:shadow-lg transition-all duration-300 border border-gray-200">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                  <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                    {appointment.customer.name.charAt(0)}
                                  </div>
                                  <div>
                                    <h3 className="font-bold text-gray-900 text-lg">{appointment.customer.name}</h3>
                                    <p className="text-purple-600 font-medium">{appointment.services.map(s => s.name).join(', ')}</p>
                                    <div className="flex items-center space-x-4 mt-1">
                                      <p className="text-sm text-gray-600 flex items-center">
                                        <Clock className="w-4 h-4 mr-1" />
                                        {appointment.time}
                                      </p>
                                      <p className="text-sm text-gray-600 flex items-center">
                                        <Phone className="w-4 h-4 mr-1" />
                                        {appointment.customer.phone}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-4">
                                  <div className="text-right">
                                    <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                                      getStatusColor(appointment.status)
                                    }`}>
                                      {getStatusText(appointment.status)}
                                    </span>
                                    <p className="font-bold text-gray-900 text-xl mt-2">₺{appointment.totalPrice}</p>
                                  </div>
                                  {appointment.status === 'pending' && (
                                    <div className="flex flex-col space-y-2">
                                      <Button
                                        size="sm"
                                        onClick={() => handleAppointmentAction(appointment.id, 'confirm')}
                                        className="bg-gradient-to-r from-green-500 to-emerald-500"
                                      >
                                        <CheckCircle className="w-4 h-4 mr-1" />
                                        Onayla
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleAppointmentAction(appointment.id, 'cancel')}
                                        className="text-red-600 border-red-600 hover:bg-red-50"
                                      >
                                        <XCircle size={16} className="mr-1" />
                                        İptal
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                  
                  {/* Upcoming Appointments */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Yaklaşan Randevular</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {upcomingAppointments.length === 0 ? (
                        <div className="text-center py-8">
                          <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
                          <p className="text-gray-500">Yaklaşan randevunuz bulunmuyor.</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {upcomingAppointments.slice(0, 5).map((appointment) => (
                            <div key={appointment.id} className="border rounded-lg p-4">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-3 mb-2">
                                    <h3 className="font-semibold">{appointment.customer.name}</h3>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                      getStatusColor(appointment.status)
                                    }`}>
                                      {getStatusText(appointment.status)}
                                    </span>
                                  </div>
                                  <div className="text-sm text-gray-600 space-y-1">
                                    <p>📅 {formatDate(appointment.date)} - {appointment.time}</p>
                                    <p>💄 {appointment.services.map(s => s.name).join(', ')}</p>
                                    <p>💰 {appointment.totalPrice}₺</p>
                                    <p>📞 {appointment.customer.phone}</p>
                                  </div>
                                </div>
                                {appointment.status === 'pending' && (
                                  <div className="flex space-x-2">
                                    <Button
                                      size="sm"
                                      onClick={() => handleAppointmentAction(appointment.id, 'confirm')}
                                      className="bg-green-600 hover:bg-green-700"
                                    >
                                      <CheckCircle size={16} className="mr-1" />
                                      Onayla
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleAppointmentAction(appointment.id, 'cancel')}
                                      className="text-red-600 border-red-600 hover:bg-red-50"
                                    >
                                      <XCircle size={16} className="mr-1" />
                                      İptal
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
              
              {/* Performans */}
              {activeTab === 'performance' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      Performans Analizi
                    </h2>
                    <div className="flex items-center space-x-3">
                      <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
                        <option>Son 6 Ay</option>
                        <option>Son 1 Yıl</option>
                      </select>
                      <Button className="bg-gradient-to-r from-purple-500 to-pink-500">
                        <Download className="w-4 h-4 mr-2" />
                        Performans Raporu
                      </Button>
                    </div>
                  </div>

                  {/* Performance Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-0 shadow-xl">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-emerald-600 mb-1">Toplam Gelir</p>
                            <p className="text-3xl font-bold text-emerald-900">₺89,500</p>
                            <p className="text-xs text-emerald-600 mt-1">Son 6 ay</p>
                          </div>
                          <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-0 shadow-xl">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-blue-600 mb-1">Toplam Randevu</p>
                            <p className="text-3xl font-bold text-blue-900">327</p>
                            <p className="text-xs text-blue-600 mt-1">Son 6 ay</p>
                          </div>
                          <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                            <Calendar className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-0 shadow-xl">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-amber-600 mb-1">Ortalama Puan</p>
                            <p className="text-3xl font-bold text-amber-900">4.8</p>
                            <p className="text-xs text-amber-600 mt-1">156 değerlendirme</p>
                          </div>
                          <div className="w-12 h-12 bg-amber-500 rounded-full flex items-center justify-center">
                            <Star className="w-6 h-6 text-white" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Performance Chart */}
                  <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
                        Aylık Performans Trendi
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={performanceData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="month" stroke="#666" />
                          <YAxis yAxisId="left" stroke="#666" />
                          <YAxis yAxisId="right" orientation="right" stroke="#666" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                              border: 'none', 
                              borderRadius: '8px', 
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
                            }} 
                          />
                          <Line 
                            yAxisId="left" 
                            type="monotone" 
                            dataKey="appointments" 
                            stroke="#8B5CF6" 
                            strokeWidth={3}
                            dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 6 }}
                            activeDot={{ r: 8, stroke: '#8B5CF6', strokeWidth: 2 }}
                          />
                          <Line 
                            yAxisId="right" 
                            type="monotone" 
                            dataKey="revenue" 
                            stroke="#EC4899" 
                            strokeWidth={3}
                            dot={{ fill: '#EC4899', strokeWidth: 2, r: 6 }}
                            activeDot={{ r: 8, stroke: '#EC4899', strokeWidth: 2 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Performance Goals */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Target className="w-5 h-5 mr-2 text-purple-600" />
                          Aylık Hedefler
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium">Randevu Hedefi</span>
                              <span className="text-sm text-gray-600">58/60</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" style={{width: '97%'}}></div>
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium">Gelir Hedefi</span>
                              <span className="text-sm text-gray-600">₺15,900/₺18,000</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full" style={{width: '88%'}}></div>
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium">Müşteri Memnuniyeti</span>
                              <span className="text-sm text-gray-600">4.8/5.0</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full" style={{width: '96%'}}></div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Award className="w-5 h-5 mr-2 text-purple-600" />
                          Başarılar & Rozetler
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg">
                            <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-2">
                              <Star className="w-6 h-6 text-white" />
                            </div>
                            <p className="text-xs font-medium text-yellow-800">5 Yıldız Uzman</p>
                          </div>
                          <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                            <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
                              <TrendingUp className="w-6 h-6 text-white" />
                            </div>
                            <p className="text-xs font-medium text-purple-800">Performans Lideri</p>
                          </div>
                          <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                              <Users className="w-6 h-6 text-white" />
                            </div>
                            <p className="text-xs font-medium text-green-800">Müşteri Dostu</p>
                          </div>
                          <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                              <Award className="w-6 h-6 text-white" />
                            </div>
                            <p className="text-xs font-medium text-blue-800">Kalite Uzmanı</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {/* Müşterilerim */}
              {activeTab === 'customers' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      Müşterilerim
                    </h2>
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                          type="text"
                          placeholder="Müşteri ara..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>
                      <Button className="bg-gradient-to-r from-purple-500 to-pink-500">
                        <Plus className="w-4 h-4 mr-2" />
                        Yeni Müşteri
                      </Button>
                    </div>
                  </div>

                  {/* Customer Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-0 shadow-xl">
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Users className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-2xl font-bold text-blue-900">156</p>
                        <p className="text-sm text-blue-600">Toplam Müşteri</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-green-50 to-green-100 border-0 shadow-xl">
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                          <TrendingUp className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-2xl font-bold text-green-900">89</p>
                        <p className="text-sm text-green-600">Aktif Müşteri</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-0 shadow-xl">
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Star className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-2xl font-bold text-purple-900">4.8</p>
                        <p className="text-sm text-purple-600">Ortalama Puan</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-0 shadow-xl">
                      <CardContent className="p-6 text-center">
                        <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-3">
                          <DollarSign className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-2xl font-bold text-orange-900">₺573</p>
                        <p className="text-sm text-orange-600">Ortalama Harcama</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Customer List */}
                  <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Users className="w-5 h-5 mr-2 text-purple-600" />
                        Müşteri Listesi
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-gray-200">
                              <th className="text-left py-3 px-4 font-medium text-gray-700">Müşteri</th>
                              <th className="text-left py-3 px-4 font-medium text-gray-700">Son Ziyaret</th>
                              <th className="text-left py-3 px-4 font-medium text-gray-700">Toplam Harcama</th>
                              <th className="text-left py-3 px-4 font-medium text-gray-700">Ziyaret Sayısı</th>
                              <th className="text-left py-3 px-4 font-medium text-gray-700">Puan</th>
                              <th className="text-left py-3 px-4 font-medium text-gray-700">İşlemler</th>
                            </tr>
                          </thead>
                          <tbody>
                            {recentCustomers.map((customer) => (
                              <tr key={customer.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                <td className="py-4 px-4">
                                  <div className="flex items-center">
                                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-medium mr-3">
                                      {customer.name.charAt(0)}
                                    </div>
                                    <span className="font-medium text-gray-900">{customer.name}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-4 text-gray-600">{customer.lastVisit}</td>
                                <td className="py-4 px-4 font-medium text-gray-900">₺{customer.totalSpent}</td>
                                <td className="py-4 px-4 text-gray-600">{customer.visits}</td>
                                <td className="py-4 px-4">
                                  <div className="flex items-center">
                                    <Star className="w-4 h-4 text-yellow-400 mr-1" />
                                    <span className="text-gray-900">{customer.rating}</span>
                                  </div>
                                </td>
                                <td className="py-4 px-4">
                                  <div className="flex items-center space-x-2">
                                    <Button size="sm" variant="outline" className="text-purple-600 border-purple-600 hover:bg-purple-50">
                                      <Eye className="w-4 h-4" />
                                    </Button>
                                    <Button size="sm" variant="outline" className="text-blue-600 border-blue-600 hover:bg-blue-50">
                                      <Phone className="w-4 h-4" />
                                    </Button>
                                    <Button size="sm" variant="outline" className="text-green-600 border-green-600 hover:bg-green-50">
                                      <CalendarIcon className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Çalışma Takvimi */}
              {activeTab === 'schedule' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold">Çalışma Takvimi</h2>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Çalışma Saatleri</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">Mevcut Çalışma Saatleri:</span>
                          <span className="text-purple-600 font-semibold">{currentStaff.workingHours}</span>
                        </div>
                        <div className="border-t pt-4">
                          <h4 className="font-medium mb-3">Haftalık Program</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'].map((day, index) => (
                              <div key={day} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <span className="font-medium">{day}</span>
                                <span className={`text-sm ${
                                  index === 6 ? 'text-red-600' : 'text-green-600'
                                }`}>
                                  {index === 6 ? 'Kapalı' : currentStaff.workingHours}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
              
              {/* Bildirimler */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold">Bildirimler</h2>
                  
                  <Card>
                    <CardContent className="p-6">
                      <div className="text-center py-8">
                        <Bell size={48} className="mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-500">Henüz bildiriminiz bulunmuyor.</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
              
              {/* Profil */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      Profil Bilgileri
                    </h2>
                    <Button className="bg-gradient-to-r from-purple-500 to-pink-500">
                      <Edit className="w-4 h-4 mr-2" />
                      Profili Düzenle
                    </Button>
                  </div>
                  
                  {/* Profile Header */}
                  <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-0 shadow-xl">
                    <CardContent className="p-8">
                      <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
                        <div className="relative">
                          <div className="w-32 h-32 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white text-4xl font-bold">
                            {currentStaff.name.charAt(0)}
                          </div>
                          <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-white" />
                          </div>
                        </div>
                        <div className="flex-1 text-center md:text-left">
                          <h3 className="text-3xl font-bold text-gray-900 mb-2">{currentStaff.name}</h3>
                          <p className="text-lg text-purple-600 font-medium mb-4">{currentStaff.specialties.join(' • ')}</p>
                          <div className="flex flex-wrap justify-center md:justify-start gap-4 mb-6">
                            <div className="flex items-center text-gray-600">
                              <Mail className="w-5 h-5 mr-2" />
                              <span>{currentStaff.email}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                              <Phone className="w-5 h-5 mr-2" />
                              <span>{currentStaff.phone}</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                              <Clock className="w-5 h-5 mr-2" />
                              <span>{currentStaff.workingHours}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-center md:justify-start space-x-6">
                            <div className="text-center">
                              <div className="flex items-center justify-center">
                                <Star className="w-5 h-5 text-yellow-400 mr-1" />
                                <span className="text-2xl font-bold text-gray-900">{currentStaff.rating}</span>
                              </div>
                              <p className="text-sm text-gray-600">Değerlendirme</p>
                            </div>
                            <div className="text-center">
                              <p className="text-2xl font-bold text-gray-900">156</p>
                              <p className="text-sm text-gray-600">Toplam Müşteri</p>
                            </div>
                            <div className="text-center">
                              <p className="text-2xl font-bold text-gray-900">89%</p>
                              <p className="text-sm text-gray-600">Memnuniyet</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Profile Details */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <User className="w-5 h-5 mr-2 text-purple-600" />
                          Kişisel Bilgiler
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-6">
                          <div className="grid grid-cols-1 gap-4">
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <label className="block text-sm font-medium text-gray-700 mb-2">Ad Soyad</label>
                              <p className="text-lg font-semibold text-gray-900">{currentStaff.name}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <label className="block text-sm font-medium text-gray-700 mb-2">E-posta</label>
                              <p className="text-lg font-semibold text-gray-900">{currentStaff.email}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <label className="block text-sm font-medium text-gray-700 mb-2">Telefon</label>
                              <p className="text-lg font-semibold text-gray-900">{currentStaff.phone}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                              <label className="block text-sm font-medium text-gray-700 mb-2">Çalışma Saatleri</label>
                              <p className="text-lg font-semibold text-gray-900">{currentStaff.workingHours}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Award className="w-5 h-5 mr-2 text-purple-600" />
                          Uzmanlık & Başarılar
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-6">
                          <div>
                            <h4 className="font-medium mb-3 text-gray-700">Uzmanlık Alanları</h4>
                            <div className="flex flex-wrap gap-2">
                              {currentStaff.specialties.map((specialty, index) => (
                                <span key={index} className="px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 rounded-full text-sm font-medium">
                                  {specialty}
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-3 text-gray-700">Başarılar</h4>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg">
                                <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-2">
                                  <Star className="w-5 h-5 text-white" />
                                </div>
                                <p className="text-xs font-medium text-yellow-800">5 Yıldız Uzman</p>
                              </div>
                              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-2">
                                  <Users className="w-5 h-5 text-white" />
                                </div>
                                <p className="text-xs font-medium text-green-800">Müşteri Dostu</p>
                              </div>
                              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                                  <Award className="w-5 h-5 text-white" />
                                </div>
                                <p className="text-xs font-medium text-blue-800">Kalite Uzmanı</p>
                              </div>
                              <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-2">
                                  <TrendingUp className="w-5 h-5 text-white" />
                                </div>
                                <p className="text-xs font-medium text-purple-800">Performans Lideri</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Performance Summary */}
                  <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
                        Performans Özeti
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Calendar className="w-8 h-8 text-white" />
                          </div>
                          <p className="text-3xl font-bold text-blue-900 mb-2">327</p>
                          <p className="text-sm text-blue-600">Toplam Randevu</p>
                          <p className="text-xs text-blue-500 mt-1">Son 6 ay</p>
                        </div>
                        <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <DollarSign className="w-8 h-8 text-white" />
                          </div>
                          <p className="text-3xl font-bold text-green-900 mb-2">₺89,500</p>
                          <p className="text-sm text-green-600">Toplam Gelir</p>
                          <p className="text-xs text-green-500 mt-1">Son 6 ay</p>
                        </div>
                        <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
                          <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Users className="w-8 h-8 text-white" />
                          </div>
                          <p className="text-3xl font-bold text-purple-900 mb-2">156</p>
                          <p className="text-sm text-purple-600">Toplam Müşteri</p>
                          <p className="text-xs text-purple-500 mt-1">Aktif: 89</p>
                        </div>
                        <div className="text-center p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl">
                          <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Star className="w-8 h-8 text-white" />
                          </div>
                          <p className="text-3xl font-bold text-yellow-900 mb-2">{currentStaff.rating}</p>
                          <p className="text-sm text-yellow-600">Ortalama Puan</p>
                          <p className="text-xs text-yellow-500 mt-1">156 değerlendirme</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Staff;