import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Edit, Trash2, Star, Heart, Phone, Mail, MapPin, Filter, ChevronDown, Search } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuth, useRequireAuth } from '@/hooks/useAuth';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useServiceStore } from '@/store/serviceStore';
import { appointmentService } from '@/services/appointmentService';
import favoriteService, { Favorite } from '@/services/favoriteService';
import { useApiCall } from '@/hooks/useAsync';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import AdvancedSearch from '@/components/search/AdvancedSearch';

type ProfileTab = 'appointments' | 'favorites' | 'profile' | 'history' | 'search';

const Profile: React.FC = () => {
  useRequireAuth(); // Redirect if not authenticated
  
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ProfileTab>('appointments');
  const { user } = useAuth();
  
  // Favorites filtering and sorting states
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'priority' | 'name'>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const { appointments, cancelAppointment } = useAppointmentStore();
  const { services } = useServiceStore();
  
  // Load user appointments
  const { data: userAppointments, loading: appointmentsLoading } = useApiCall(
    () => appointmentService.getAppointments({ customerId: user?.email }),
    [user?.email],
    { immediate: true, showErrorToast: false }
  );
  
  const [userProfile, setUserProfile] = useState({
    name: user?.name || 'Misafir Kullanıcı',
    email: user?.email || 'email@example.com',
    phone: user?.phone || '+90 555 000 0000',
    address: 'Adres bilgisi eklenmemiş',
    birthDate: '1990-01-01',
    memberSince: '2024-01-15'
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(userProfile);
  
  useEffect(() => {
    if (user) {
      const updatedProfile = {
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: 'Adres bilgisi eklenmemiş',
        birthDate: '1990-01-01',
        memberSince: '2024-01-15'
      };
      setUserProfile(updatedProfile);
      setEditForm(updatedProfile);
    }
  }, [user]);
  
  const tabs = [
    { id: 'appointments', title: 'Randevularım', icon: Calendar },
    { id: 'history', title: 'Geçmiş', icon: Clock },
    { id: 'favorites', title: 'Favorilerim', icon: Heart },
    { id: 'search', title: 'Gelişmiş Arama', icon: Search },
    { id: 'profile', title: 'Profil Bilgileri', icon: User }
  ];
  
  const upcomingAppointments = appointments.filter(apt => {
    const appointmentDate = new Date(apt.date);
    const today = new Date();
    return appointmentDate >= today;
  });
  
  const pastAppointments = appointments.filter(apt => {
    const appointmentDate = new Date(apt.date);
    const today = new Date();
    return appointmentDate < today;
  });
  
  // Load user favorites
  const { data: favoritesData, loading: favoritesLoading, execute: refetchFavorites } = useApiCall<{ favorites: Favorite[]; total: number }>(
    async () => {
      const params: any = { limit: 20, sort: sortBy };
      if (selectedCategory) {
        params.category = selectedCategory;
      }
      const response = await favoriteService.getFavorites(params);
      return { success: true, data: response as { favorites: Favorite[]; total: number } };
    },
    [user?.email, selectedCategory, sortBy],
    { immediate: true, showErrorToast: false }
  );
  
  const favoriteServices = favoritesData?.favorites || [];
  
  // Available categories for filtering
  const categories = [
    { value: '', label: 'Tüm Kategoriler' },
    { value: 'hair', label: 'Saç Bakımı' },
    { value: 'skin', label: 'Cilt Bakımı' },
    { value: 'makeup', label: 'Makyaj' },
    { value: 'nails', label: 'Nail Art' }
  ];
  
  // Sort options
  const sortOptions = [
    { value: 'newest', label: 'En Yeni' },
    { value: 'oldest', label: 'En Eski' },
    { value: 'priority', label: 'Öncelik' },
    { value: 'name', label: 'İsim' }
  ];
  
  const handleCancelAppointment = (appointmentId: string) => {
    cancelAppointment(appointmentId);
    toast.success('Randevu iptal edildi');
  };
  
  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would call an API to update user profile
    // For now, we'll just update local state
    setUserProfile(editForm);
    setIsEditing(false);
    toast.success('Profil bilgileri güncellendi!');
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
        <div className="bg-professional-gradient text-white relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-20 right-20 w-48 h-48 bg-white rounded-full blur-3xl animate-pulse delay-1000"></div>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
            <div className="flex items-center space-x-8 animate-fade-in">
              <div className="w-32 h-32 glass border-4 border-white/30 rounded-3xl flex items-center justify-center shadow-professional-lg">
                <User size={64} className="text-white" />
              </div>
              <div>
                <h1 className="text-5xl font-bold font-display mb-4">{userProfile.name}</h1>
                <p className="text-white/90 text-xl mb-4 font-medium">
                  💎 Premium Üye - {formatDate(userProfile.memberSince)}
                </p>
                <div className="flex items-center space-x-6">
                  <div className="flex items-center glass px-4 py-2 rounded-2xl border border-white/20">
                    <Mail size={20} className="mr-3" />
                    <span className="text-lg font-medium">{userProfile.email}</span>
                  </div>
                  <div className="flex items-center glass px-4 py-2 rounded-2xl border border-white/20">
                    <Phone size={20} className="mr-3" />
                    <span className="text-lg font-medium">{userProfile.phone}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <div className="lg:w-80">
              <Card className="glass border-professional shadow-professional-lg">
                <CardContent className="p-0">
                  <nav className="space-y-2 p-4">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;
                      
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id as ProfileTab)}
                          className={`w-full flex items-center px-6 py-4 text-left transition-all duration-300 rounded-2xl font-medium text-lg hover-lift ${
                            isActive
                              ? 'bg-professional-gradient text-white shadow-professional'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <Icon size={24} className="mr-4" />
                          {tab.title}
                        </button>
                      );
                    })}
                  </nav>
                </CardContent>
              </Card>
              
              {/* Quick Stats */}
              <Card className="mt-8 glass border-professional shadow-professional-lg">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold font-display text-gray-900">📊 İstatistikler</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl">
                      <span className="text-lg font-medium text-gray-700">📅 Toplam Randevu</span>
                      <span className="font-bold text-2xl text-blue-600">{appointments.length}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-2xl">
                      <span className="text-lg font-medium text-gray-700">⏰ Yaklaşan</span>
                      <span className="font-bold text-2xl text-green-600">{upcomingAppointments.length}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-pink-50 to-pink-100 rounded-2xl">
                      <span className="text-lg font-medium text-gray-700">❤️ Favori Hizmet</span>
                      <span className="font-bold text-2xl text-pink-600">{favoriteServices.length}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Main Content */}
            <div className="flex-1">
              {/* Randevularım */}
              {activeTab === 'appointments' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-4xl font-bold font-display text-gray-900 animate-fade-in">📅 Yaklaşan Randevularım</h2>
                    <Button 
                      onClick={() => navigate('/booking')}
                      className="bg-professional-gradient hover:shadow-professional-lg px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 hover-lift"
                    >
                      ✨ Yeni Randevu Al
                    </Button>
                  </div>
                  
                  {appointmentsLoading ? (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <div className="w-8 h-8 border-2 border-pink-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Randevular yükleniyor...</p>
                      </CardContent>
                    </Card>
                  ) : upcomingAppointments.length === 0 ? (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz randevunuz yok</h3>
                        <p className="text-gray-600 mb-4">İlk randevunuzu almak için hemen başlayın!</p>
                        <Button onClick={() => navigate('/booking')}>Randevu Al</Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-6">
                      {upcomingAppointments.map((appointment) => (
                        <Card key={appointment.id} className="glass border-professional shadow-professional hover:shadow-professional-lg transition-all duration-300 hover-lift animate-fade-in">
                          <CardContent className="p-8">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center mb-4">
                                  <h3 className="text-2xl font-bold font-display mr-4 text-gray-900">
                                    {appointment.services.map(s => s.name).join(', ')}
                                  </h3>
                                  <span className={`px-4 py-2 rounded-2xl text-base font-bold shadow-professional ${
                                    getStatusColor(appointment.status)
                                  }`}>
                                    {getStatusText(appointment.status)}
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-lg text-gray-700 mb-6">
                                  <div className="flex items-center bg-gray-50 px-4 py-3 rounded-2xl">
                                    <Calendar size={24} className="mr-3 text-pink-600" />
                                    <span className="font-medium">{formatDate(appointment.date)}</span>
                                  </div>
                                  <div className="flex items-center bg-gray-50 px-4 py-3 rounded-2xl">
                                    <Clock size={24} className="mr-3 text-pink-600" />
                                    <span className="font-medium">{appointment.time} ({appointment.services.reduce((total, service) => total + service.duration, 0)} dk)</span>
                                  </div>
                                  <div className="flex items-center bg-gray-50 px-4 py-3 rounded-2xl">
                                    <User size={24} className="mr-3 text-pink-600" />
                                    <span className="font-medium">{appointment.staff.name}</span>
                                  </div>
                                </div>
                                <div className="bg-pink-50 px-6 py-4 rounded-2xl border-2 border-pink-200">
                                  <span className="text-2xl font-bold text-pink-600">
                                    💰 {appointment.totalPrice}₺
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-3 ml-6">
                                <Button 
                                  variant="outline" 
                                  className="px-6 py-3 rounded-2xl font-bold border-2 hover-lift transition-all duration-300"
                                >
                                  <Edit size={20} className="mr-2" />
                                  Düzenle
                                </Button>
                                <Button 
                                  variant="outline"
                                  onClick={() => handleCancelAppointment(appointment.id)}
                                  className="px-6 py-3 rounded-2xl font-bold border-2 hover-lift transition-all duration-300 text-red-600 border-red-300 hover:bg-red-50"
                                >
                                  <Trash2 size={20} className="mr-2" />
                                  İptal
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              {/* Geçmiş */}
              {activeTab === 'history' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold">Randevu Geçmişi</h2>
                  
                  {pastAppointments.length === 0 ? (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <Clock size={48} className="mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz geçmiş randevunuz yok</h3>
                        <p className="text-gray-600">İlk randevunuzu aldıktan sonra burada görünecek.</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-4">
                      {pastAppointments.map((appointment) => (
                        <Card key={appointment.id}>
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center mb-2">
                                  <h3 className="text-lg font-semibold mr-3">
                                    {appointment.services.map(s => s.name).join(', ')}
                                  </h3>
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    getStatusColor(appointment.status)
                                  }`}>
                                    {getStatusText(appointment.status)}
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                                  <div className="flex items-center">
                                    <Calendar size={16} className="mr-2" />
                                    {formatDate(appointment.date)}
                                  </div>
                                  <div className="flex items-center">
                                    <Clock size={16} className="mr-2" />
                                    {appointment.time} ({appointment.services.reduce((total, service) => total + service.duration, 0)} dk)
                                  </div>
                                  <div className="flex items-center">
                                    <User size={16} className="mr-2" />
                                    {appointment.staff.name}
                                  </div>
                                </div>
                                <div className="mt-3">
                                  <span className="text-lg font-bold text-gray-600">
                                    {appointment.totalPrice}₺
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-2 ml-4">
                                <Button size="sm" variant="outline">
                                  <Star size={16} className="mr-1" />
                                  Değerlendir
                                </Button>
                                <Button 
                                  size="sm" 
                                  onClick={() => navigate('/booking', { state: { selectedService: appointment.services[0] } })}
                                >
                                  Tekrar Al
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              {/* Favorilerim */}
              {activeTab === 'favorites' && (
                <div className="space-y-6">
                  <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
                    <h2 className="text-4xl font-bold font-display text-gray-900 animate-fade-in">❤️ Favori Hizmetlerim</h2>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button 
                        onClick={() => setShowFilters(!showFilters)}
                        variant="outline"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-gray-200 hover:border-pink-300 transition-all duration-300"
                      >
                        <Filter size={18} />
                        Filtrele
                        <ChevronDown size={16} className={`transition-transform duration-300 ${showFilters ? 'rotate-180' : ''}`} />
                      </Button>
                      <Button 
                        onClick={() => navigate('/services')}
                        className="bg-professional-gradient hover:shadow-professional-lg px-6 py-2 rounded-xl font-bold transition-all duration-300 hover-lift"
                      >
                        ✨ Hizmetleri Keşfet
                      </Button>
                    </div>
                  </div>
                  
                  {/* Filters */}
                  {showFilters && (
                    <Card className="glass border-professional animate-fade-in">
                      <CardContent className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Category Filter */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
                            <select
                              value={selectedCategory}
                              onChange={(e) => setSelectedCategory(e.target.value)}
                              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                            >
                              {categories.map((category) => (
                                <option key={category.value} value={category.value}>
                                  {category.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          {/* Sort Filter */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Sıralama</label>
                            <select
                              value={sortBy}
                              onChange={(e) => setSortBy(e.target.value as any)}
                              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300"
                            >
                              {sortOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        
                        {/* Filter Summary */}
                        <div className="mt-4 flex flex-wrap gap-2">
                          {selectedCategory && (
                            <span className="inline-flex items-center gap-1 bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-sm font-medium">
                              {categories.find(c => c.value === selectedCategory)?.label}
                              <button
                                onClick={() => setSelectedCategory('')}
                                className="ml-1 hover:text-pink-600 transition-colors"
                              >
                                ×
                              </button>
                            </span>
                          )}
                          <span className="inline-flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                            Sıralama: {sortOptions.find(s => s.value === sortBy)?.label}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  
                  {favoritesLoading ? (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <div className="w-8 h-8 border-2 border-pink-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Favoriler yükleniyor...</p>
                      </CardContent>
                    </Card>
                  ) : favoriteServices.length === 0 ? (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <Heart size={48} className="mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Henüz favori hizmetiniz yok</h3>
                        <p className="text-gray-600 mb-4">Beğendiğiniz hizmetleri favorilere ekleyerek kolayca erişebilirsiniz!</p>
                        <Button onClick={() => navigate('/services')}>Hizmetleri Keşfet</Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {favoriteServices.map((favorite: Favorite) => (
                        <Card key={favorite._id} className="glass border-professional shadow-professional hover:shadow-professional-lg transition-all duration-300 hover-lift animate-fade-in">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start mb-4">
                              <h3 className="font-bold text-xl font-display text-gray-900">{favorite.service.name}</h3>
                              <div className="flex items-center gap-2">
                                <div className="flex items-center bg-pink-100 px-2 py-1 rounded-full">
                                  <span className="text-xs font-medium text-pink-600">Öncelik: {favorite.priority}</span>
                                </div>
                                <button
                                  onClick={async () => {
                                    try {
                                      await favoriteService.removeFromFavorites(favorite.service._id);
                                      await refetchFavorites();
                                      toast.success('Favorilerden kaldırıldı!');
                                    } catch (error) {
                                      toast.error('Bir hata oluştu!');
                                    }
                                  }}
                                  className="text-red-500 hover:text-red-700 transition-colors"
                                >
                                  <Heart size={20} className="fill-current" />
                                </button>
                              </div>
                            </div>
                            
                            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{favorite.service.description}</p>
                            
                            {favorite.notes && (
                              <div className="bg-blue-50 p-3 rounded-lg mb-4">
                                <p className="text-sm text-blue-800">📝 {favorite.notes}</p>
                              </div>
                            )}
                            
                            {favorite.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-4">
                                {favorite.tags.map((tag, index) => (
                                  <span key={index} className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs">
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                            
                            <div className="flex justify-between items-center mb-4">
                              <span className="text-pink-600 font-bold text-xl">{favorite.service.price}₺</span>
                              <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Clock size={16} />
                                <span>{favorite.service.duration} dk</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star 
                                    key={i} 
                                    size={16} 
                                    className={i < Math.floor(favorite.service.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'} 
                                  />
                                ))}
                                <span className="text-sm text-gray-600 ml-1">({favorite.service.rating})</span>
                              </div>
                              <span className="text-xs text-gray-500">
                                {new Date(favorite.addedAt).toLocaleDateString('tr-TR')}
                              </span>
                            </div>
                            
                            <Button 
                              className="w-full bg-professional-gradient hover:shadow-professional-lg rounded-xl font-bold transition-all duration-300 hover-lift"
                              onClick={() => navigate('/booking', { state: { selectedService: favorite.service } })}
                            >
                              💫 Randevu Al
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              {/* Gelişmiş Arama */}
              {activeTab === 'search' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Gelişmiş Arama</h2>
                  </div>
                  
                  <Card>
                    <CardContent className="p-6">
                      <AdvancedSearch />
                    </CardContent>
                  </Card>
                </div>
              )}
              
              {/* Profil Bilgileri */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Profil Bilgileri</h2>
                    <Button 
                      onClick={() => setIsEditing(!isEditing)}
                      variant={isEditing ? "outline" : "primary"}
                    >
                      <Edit size={16} className="mr-2" />
                      {isEditing ? 'İptal' : 'Düzenle'}
                    </Button>
                  </div>
                  
                  <Card>
                    <CardContent className="p-6">
                      {isEditing ? (
                        <form onSubmit={handleProfileUpdate} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium mb-2">Ad Soyad</label>
                              <input
                                type="text"
                                value={editForm.name}
                                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">E-posta</label>
                              <input
                                type="email"
                                value={editForm.email}
                                onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">Telefon</label>
                              <input
                                type="tel"
                                value={editForm.phone}
                                onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-2">Doğum Tarihi</label>
                              <input
                                type="date"
                                value={editForm.birthDate}
                                onChange={(e) => setEditForm({...editForm, birthDate: e.target.value})}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Adres</label>
                            <textarea
                              value={editForm.address}
                              onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                              rows={3}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                            />
                          </div>
                          <div className="flex gap-4">
                            <Button type="submit">
                              Kaydet
                            </Button>
                            <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                              İptal
                            </Button>
                          </div>
                        </form>
                      ) : (
                        <div className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <h3 className="text-sm font-medium text-gray-500 mb-1">Ad Soyad</h3>
                              <p className="text-lg">{userProfile.name}</p>
                            </div>
                            <div>
                              <h3 className="text-sm font-medium text-gray-500 mb-1">E-posta</h3>
                              <p className="text-lg">{userProfile.email}</p>
                            </div>
                            <div>
                              <h3 className="text-sm font-medium text-gray-500 mb-1">Telefon</h3>
                              <p className="text-lg">{userProfile.phone}</p>
                            </div>
                            <div>
                              <h3 className="text-sm font-medium text-gray-500 mb-1">Doğum Tarihi</h3>
                              <p className="text-lg">{formatDate(userProfile.birthDate)}</p>
                            </div>
                          </div>
                          <div>
                            <h3 className="text-sm font-medium text-gray-500 mb-1">Adres</h3>
                            <p className="text-lg flex items-center">
                              <MapPin size={16} className="mr-2 text-gray-400" />
                              {userProfile.address}
                            </p>
                          </div>
                        </div>
                      )}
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

export default Profile;