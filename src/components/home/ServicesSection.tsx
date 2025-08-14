import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useServiceStore } from '@/store/serviceStore';
import { Link } from 'react-router-dom';

const ServicesSection: React.FC = () => {
  const { categories, services } = useServiceStore();
  
  const getServicesByCategory = (categoryId: string) => {
    const categoryMap: { [key: string]: string } = {
      '1': 'hair',
      '2': 'skin', 
      '3': 'makeup',
      '4': 'nails'
    };
    
    const categoryType = categoryMap[categoryId];
    return services.filter(service => service.category === categoryType).slice(0, 2);
  };
  
  return (
    <section className="py-24 bg-gradient-to-br from-gray-50 via-white to-pink-50 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-yellow-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <div className="text-center mb-20 animate-fade-in">
          <div className="inline-flex items-center px-6 py-3 glass rounded-full mb-6 shadow-professional">
            <span className="text-pink-600 font-bold text-base">✨ Premium Hizmetlerimiz</span>
          </div>
          <h2 className="text-5xl lg:text-7xl font-bold font-display text-gray-900 mb-6 animate-slide-up">
            Size Özel 
            <span className="professional-gradient bg-clip-text text-transparent"> Güzellik </span>
            Deneyimi
          </h2>
          <p className="text-2xl text-gray-700 max-w-4xl mx-auto leading-relaxed font-medium animate-slide-up" style={{animationDelay: '200ms'}}>
            Profesyonel ekibimiz ve premium ürünlerimizle size en iyi hizmeti sunuyoruz. 
            Her kategoride uzman kadromuzla güzelliğinizi ortaya çıkarın.
          </p>
        </div>
        
        {/* Service Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {categories.map((category, index) => {
            const categoryServices = getServicesByCategory(category.id);
            
            return (
              <Card key={category.id} className="group glass border-professional shadow-professional hover:shadow-professional-lg transition-all duration-500 hover-lift animate-fade-in">
                <CardHeader className="text-center pb-6">
                  <div className="w-20 h-20 mx-auto bg-professional-gradient rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-professional">
                    <span className="text-4xl">{category.icon}</span>
                  </div>
                  <CardTitle className="text-2xl font-bold font-display text-gray-900">{category.name}</CardTitle>
                  <p className="text-gray-700 font-medium">{category.description}</p>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-4 mb-8">
                    {categoryServices.map((service) => (
                      <div key={service.id} className="flex justify-between items-center py-3 border-b border-professional last:border-0">
                        <span className="text-gray-800 font-bold">{service.name}</span>
                        <span className="font-bold text-pink-600 bg-pink-100 px-3 py-1 rounded-xl">{service.price}₺</span>
                      </div>
                    ))}
                    {categoryServices.length === 0 && (
                      <p className="text-gray-500 italic font-medium">Yakında...</p>
                    )}
                  </div>
                  
                  <Link to={`/services?category=${category.id}`}>
                    <Button variant="outline" className="w-full group-hover:bg-pink-50 border-professional hover:shadow-professional font-bold py-3 rounded-2xl transition-all duration-300">
                      Detayları Gör
                      <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
        
        {/* Popular Services */}
        <div className="glass rounded-3xl p-12 lg:p-16 border-professional shadow-professional-lg animate-fade-in">
          <div className="text-center mb-12">
            <h3 className="text-4xl lg:text-5xl font-bold font-display text-gray-900 mb-6">Popüler Hizmetler</h3>
            <p className="text-xl text-gray-700 font-medium">En çok tercih edilen premium hizmetlerimizi keşfedin</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.slice(0, 3).map((service, index) => (
              <Card key={service.id} className="glass border-professional shadow-professional hover:shadow-professional-lg transition-all duration-500 hover-lift animate-fade-in">
                <div className="aspect-video relative overflow-hidden rounded-t-3xl">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-6 right-6 glass px-4 py-2 rounded-2xl shadow-professional">
                    <span className="font-bold text-pink-600">{service.price}₺</span>
                  </div>
                </div>
                
                <CardContent className="p-8">
                  <h4 className="text-2xl font-bold text-gray-900 mb-3">{service.name}</h4>
                  <p className="text-gray-700 mb-6 leading-relaxed">{service.description}</p>
                  
                  <div className="flex justify-between items-center mb-6">
                    <span className="flex items-center text-gray-600 bg-gray-100 px-3 py-2 rounded-xl font-medium">
                      ⏱️ {service.duration} dakika
                    </span>
                    <span className="flex items-center text-gray-600 bg-gray-100 px-3 py-2 rounded-xl font-medium">
                      👥 {service.staffIds.length} uzman
                    </span>
                  </div>
                  
                  <Link to="/booking">
                    <Button className="w-full bg-professional-gradient hover:shadow-professional-lg py-4 rounded-2xl font-bold text-lg transition-all duration-300 hover-lift">
                      Randevu Al
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link to="/services">
              <Button variant="secondary" className="px-12 py-6 rounded-2xl font-bold text-xl border-professional hover:shadow-professional-lg transition-all duration-300 hover-lift">
                Tüm Hizmetleri Gör
                <ArrowRight size={24} className="ml-3" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;