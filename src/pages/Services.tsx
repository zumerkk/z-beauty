import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, Star, Clock, Users, Heart } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useServiceStore } from '@/store/serviceStore';
import { useStaffStore } from '@/store/staffStore';
import { useAuth } from '@/hooks/useAuth';
import favoriteService from '@/services/favoriteService';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

const Services: React.FC = () => {
  const { services, categories } = useServiceStore();
  const { staff } = useStaffStore();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'duration'>('name');
  const [favoriteStatuses, setFavoriteStatuses] = useState<{ [key: string]: boolean }>({});
  
  const filteredServices = useMemo(() => {
    let filtered = services;
    
    // Kategori filtresi
    if (selectedCategory !== 'all') {
      const categoryMap: { [key: string]: string } = {
        '1': 'hair',
        '2': 'skin',
        '3': 'makeup',
        '4': 'nails'
      };
      filtered = filtered.filter(service => service.category === categoryMap[selectedCategory]);
    }
    
    // Arama filtresi
    if (searchTerm) {
      filtered = filtered.filter(service => 
        service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Fiyat filtresi
    filtered = filtered.filter(service => 
      service.price >= priceRange[0] && service.price <= priceRange[1]
    );
    
    // Sıralama
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return a.price - b.price;
        case 'duration':
          return a.duration - b.duration;
        default:
          return a.name.localeCompare(b.name);
      }
    });
    
    return filtered;
  }, [services, selectedCategory, searchTerm, priceRange, sortBy]);
  
  const getStaffForService = (serviceId: string) => {
    return staff.filter(s => s.serviceIds.includes(serviceId));
  };
  
  // Load favorite statuses for all services
  useEffect(() => {
    if (user && services.length > 0) {
      const loadFavoriteStatuses = async () => {
        const statuses: { [key: string]: boolean } = {};
        for (const service of services) {
          try {
             const response = await favoriteService.checkIsFavorite(service.id) as { isFavorite: boolean };
             statuses[service.id] = response?.isFavorite || false;
           } catch (error) {
             statuses[service.id] = false;
           }
        }
        setFavoriteStatuses(statuses);
      };
      loadFavoriteStatuses();
    }
  }, [user, services]);
  
  const handleToggleFavorite = async (serviceId: string) => {
    if (!user) {
      toast.error('Favorilere eklemek için giriş yapmalısınız!');
      return;
    }
    
    try {
      const isFavorite = favoriteStatuses[serviceId];
      
      if (isFavorite) {
        await favoriteService.removeFromFavorites(serviceId);
        setFavoriteStatuses(prev => ({ ...prev, [serviceId]: false }));
        toast.success('Favorilerden kaldırıldı!');
      } else {
        await favoriteService.addToFavorites({ serviceId });
        setFavoriteStatuses(prev => ({ ...prev, [serviceId]: true }));
        toast.success('Favorilere eklendi!');
      }
    } catch (error) {
      toast.error('Bir hata oluştu!');
    }
  };
  
  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-professional-gradient text-white py-24 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-48 h-48 bg-white rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="text-5xl lg:text-6xl font-bold font-display mb-6 animate-fade-in">Hizmetlerimiz</h1>
          <p className="text-2xl opacity-95 max-w-3xl mx-auto leading-relaxed animate-slide-up">
            Profesyonel ekibimiz ve premium kaliteli ürünlerimizle size en lüks güzellik deneyimini sunuyoruz
          </p>
        </div>
      </section>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          {/* Sidebar - Filtreler */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 glass border-professional shadow-professional-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-xl font-bold">
                  <Filter size={24} className="mr-3 text-pink-600" />
                  Filtreler
                </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Arama */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Arama</label>
                  <div className="relative">
                    <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Hizmet ara..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border-professional rounded-2xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300 font-medium"
                    />
                  </div>
                </div>
                
                {/* Kategori */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSelectedCategory('all')}
                      className={`w-full text-left px-4 py-3 rounded-2xl transition-all duration-300 font-medium ${
                        selectedCategory === 'all'
                          ? 'bg-professional-gradient text-white shadow-professional'
                          : 'text-gray-700 hover:bg-gray-50 hover-lift'
                      }`}
                    >
                      Tümü
                    </button>
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={`w-full text-left px-4 py-3 rounded-2xl transition-all duration-300 font-medium ${
                          selectedCategory === category.id
                            ? 'bg-professional-gradient text-white shadow-professional'
                            : 'text-gray-700 hover:bg-gray-50 hover-lift'
                        }`}
                      >
                        {category.icon} {category.name}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Fiyat Aralığı */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fiyat Aralığı: {priceRange[0]}₺ - {priceRange[1]}₺
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    step="50"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                    className="w-full h-3 bg-gray-200 rounded-full appearance-none cursor-pointer slider hover-lift"
                  />
                </div>
                
                {/* Sıralama */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sırala</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'name' | 'price' | 'duration')}
                    className="w-full px-4 py-3 border-professional rounded-2xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300 font-medium"
                  >
                    <option value="name">İsme Göre</option>
                    <option value="price">Fiyata Göre</option>
                    <option value="duration">Süreye Göre</option>
                  </select>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Ana İçerik - Hizmetler */}
          <div className="lg:col-span-3">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold font-display text-gray-900 animate-fade-in">
                {filteredServices.length} Premium Hizmet Bulundu
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredServices.map((service) => {
                const serviceStaff = getStaffForService(service.id);
                
                return (
                  <Card key={service.id} className="group glass border-professional shadow-professional hover:shadow-professional-lg transition-all duration-500 hover-lift animate-fade-in">
                    <div className="aspect-video relative overflow-hidden rounded-t-3xl">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-6 right-6 flex gap-3">
                        <div className="glass px-4 py-2 rounded-2xl border-professional shadow-professional">
                          <span className="text-xl font-bold text-pink-600">{service.price}₺</span>
                        </div>
                        <button
                          onClick={() => handleToggleFavorite(service.id)}
                          className={`glass p-3 rounded-2xl border-professional shadow-professional transition-all duration-300 hover-lift ${
                            favoriteStatuses[service.id] 
                              ? 'text-red-500 bg-red-50' 
                              : 'text-gray-400 hover:text-red-500'
                          }`}
                        >
                          <Heart 
                            size={20} 
                            className={favoriteStatuses[service.id] ? 'fill-current' : ''} 
                          />
                        </button>
                      </div>
                      <div className="absolute bottom-6 left-6 bg-black/70 backdrop-blur-sm px-4 py-2 rounded-2xl">
                        <span className="text-white font-semibold">
                          {categories.find(c => {
                            const categoryMap: { [key: string]: string } = {
                              '1': 'hair', '2': 'skin', '3': 'makeup', '4': 'nails'
                            };
                            return categoryMap[c.id] === service.category;
                          })?.name}
                        </span>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                    
                    <CardContent className="p-8">
                      <CardTitle className="text-2xl font-bold font-display mb-3 text-gray-900">{service.name}</CardTitle>
                      <p className="text-gray-700 mb-6 leading-relaxed font-medium">{service.description}</p>
                      
                      <div className="flex items-center justify-between text-base text-gray-600 mb-6">
                        <div className="flex items-center bg-gray-50 px-3 py-2 rounded-xl">
                          <Clock size={18} className="mr-2 text-pink-600" />
                          <span className="font-medium">{service.duration} dakika</span>
                        </div>
                        <div className="flex items-center bg-gray-50 px-3 py-2 rounded-xl">
                          <Users size={18} className="mr-2 text-pink-600" />
                          <span className="font-medium">{serviceStaff.length} uzman</span>
                        </div>
                      </div>
                      
                      {/* Uzmanlar */}
                      <div className="mb-6">
                        <p className="text-base font-bold text-gray-800 mb-3">Uzmanlarımız:</p>
                        <div className="flex -space-x-3">
                          {serviceStaff.slice(0, 3).map((staffMember) => (
                            <div
                              key={staffMember.id}
                              className="w-12 h-12 rounded-full border-4 border-white overflow-hidden shadow-professional hover-lift"
                              title={staffMember.name}
                            >
                              <img
                                src={staffMember.image}
                                alt={staffMember.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                          {serviceStaff.length > 3 && (
                            <div className="w-12 h-12 rounded-full border-4 border-white bg-professional-gradient flex items-center justify-center shadow-professional">
                              <span className="text-sm font-bold text-white">+{serviceStaff.length - 3}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <Link to="/booking" state={{ selectedService: service }}>
                        <Button className="w-full bg-professional-gradient hover:shadow-professional-lg px-6 py-4 rounded-2xl font-bold text-lg transition-all duration-300 hover-lift">
                          Randevu Al
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            
            {filteredServices.length === 0 && (
              <div className="text-center py-20 animate-fade-in">
                <div className="w-32 h-32 mx-auto bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6 shadow-professional">
                  <Search size={48} className="text-gray-400" />
                </div>
                <h3 className="text-3xl font-bold font-display text-gray-900 mb-4">Hizmet Bulunamadı</h3>
                <p className="text-xl text-gray-600 mb-8 max-w-md mx-auto">Arama kriterlerinizi değiştirerek tekrar deneyin.</p>
                <Button 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                    setPriceRange([0, 1000]);
                  }}
                  className="bg-professional-gradient hover:shadow-professional-lg px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 hover-lift"
                >
                  Filtreleri Temizle
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Services;