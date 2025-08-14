import React from 'react';
import { Calendar, Star, Users, Award } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Link } from 'react-router-dom';

const HeroSection: React.FC = () => {
  const stats = [
    { icon: Users, label: 'Mutlu Müşteri', value: '2500+' },
    { icon: Star, label: 'Ortalama Puan', value: '4.9' },
    { icon: Calendar, label: 'Tamamlanan Randevu', value: '15000+' },
    { icon: Award, label: 'Yıllık Deneyim', value: '10+' }
  ];
  
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      {/* Background Decorations */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-96 h-96 bg-primary-200 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-float"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-secondary-200 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-float" style={{animationDelay: '2s'}}></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-gradient-to-r from-primary-200 to-secondary-200 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-float" style={{animationDelay: '4s'}}></div>
        
        {/* Additional professional elements */}
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary-400 rounded-full animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-3 h-3 bg-secondary-400 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/3 w-1 h-1 bg-primary-500 rounded-full animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Sol Taraf - İçerik */}
          <div className="space-y-10 animate-slide-up">
            <div className="space-y-6">
              <div className="inline-flex items-center px-8 py-4 glass rounded-professional shadow-professional-lg border border-white/30 animate-scale-in">
                <span className="text-primary-600 font-bold text-lg tracking-wide">✨ Türkiye'nin En İyi Premium Güzellik Salonu</span>
              </div>
              
              <h1 className="text-6xl lg:text-8xl font-bold font-display leading-tight tracking-tight">
                <span className="bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent relative">
                  Güzelliğinizi
                  <div className="absolute -bottom-2 left-0 w-full h-1 bg-professional-gradient rounded-full opacity-30"></div>
                </span>
                <br />
                <span className="text-gray-900">Keşfedin</span>
              </h1>
              
              <p className="text-xl lg:text-2xl text-secondary-700 leading-relaxed max-w-2xl font-medium tracking-wide">
                Profesyonel ekibimiz ve son teknoloji ile size özel lüks güzellik deneyimi yaşatıyoruz. 
                <span className="text-primary-600 font-semibold">Randevunuzu online alın, ödemelerinizi güvenle yapın.</span>
              </p>
            </div>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-8">
              <Link to="/booking">
                <Button variant="premium" size="xl" className="bg-professional-gradient hover:shadow-professional-lg px-12 py-6 rounded-2xl font-bold text-xl tracking-wide transition-all duration-300 hover-lift w-full sm:w-auto group relative overflow-hidden">
                  <Calendar className="mr-3 h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
                  Hemen Randevu Al
                  <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"></div>
                </Button>
              </Link>
              <Link to="/services">
                <Button variant="outline" size="xl" className="border-2 border-primary-300 hover:border-primary-500 hover:bg-primary-50 hover:shadow-professional-lg px-12 py-6 rounded-2xl font-bold text-xl tracking-wide transition-all duration-300 hover-lift w-full sm:w-auto group relative overflow-hidden">
                  Hizmetleri İncele
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary-100/50 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"></div>
                </Button>
              </Link>
            </div>
            
            {/* İstatistikler */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-12">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div key={index} className="text-center group hover-lift animate-fade-in" style={{animationDelay: `${index * 200}ms`}}>
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-professional-gradient rounded-3xl mb-4 shadow-professional group-hover:shadow-professional-lg transition-all duration-300">
                      <Icon size={28} className="text-white" />
                    </div>
                    <div className="text-3xl font-bold font-display text-gray-900 mb-1">{stat.value}</div>
                    <div className="text-base text-gray-600 font-medium">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Sağ Taraf - Görsel */}
          <div className="relative animate-fade-in">
            <div className="relative z-10">
              <img
                src="https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20modern%20beauty%20salon%20interior%20elegant%20pink%20purple%20gold%20professional%20styling%20chairs%20premium%20lighting&image_size=landscape_4_3"
                alt="Z-Beauty Premium Salon Interior"
                className="w-full h-[400px] lg:h-[600px] object-cover rounded-3xl shadow-professional-lg hover-lift"
              />
              
              {/* Enhanced Floating Cards */}
              <Card className="absolute -top-6 -left-6 w-56 glass border-professional shadow-professional-lg hover-lift animate-scale-in">
                <div className="flex items-center space-x-4 p-4">
                  <div className="w-14 h-14 bg-gradient-to-r from-emerald-400 to-green-500 rounded-2xl flex items-center justify-center shadow-professional">
                    <Star className="text-white" size={24} />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-lg">4.9/5 Puan</div>
                    <div className="text-gray-600 font-medium">2500+ Değerlendirme</div>
                  </div>
                </div>
              </Card>
              
              <Card className="absolute -bottom-6 -right-6 w-60 glass border-professional shadow-professional-lg hover-lift animate-scale-in">
                <div className="flex items-center space-x-4 p-4">
                  <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-professional">
                    <Calendar className="text-white" size={24} />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-lg">Online Randevu</div>
                    <div className="text-gray-600 font-medium">7/24 Rezervasyon</div>
                  </div>
                </div>
              </Card>
            </div>
            
            {/* Enhanced Background Decoration */}
            <div className="absolute inset-0 bg-professional-gradient rounded-3xl transform rotate-6 scale-110 opacity-10 blur-sm"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-purple-300 to-pink-300 rounded-3xl transform -rotate-3 scale-105 opacity-15 blur-lg"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;