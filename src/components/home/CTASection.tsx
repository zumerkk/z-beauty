import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const CTASection: React.FC = () => {
  const navigate = useNavigate();

  const handleBookingClick = () => {
    navigate('/booking');
  };

  return (
    <section className="py-24 bg-gradient-to-br from-gray-900 via-purple-900 to-pink-900 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/4 w-80 h-80 bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-5xl md:text-7xl font-bold font-display text-white mb-8">
            Güzellik Yolculuğunuza Bugün Başlayın!
          </h2>
          <p className="text-2xl text-pink-100 max-w-4xl mx-auto mb-12 font-medium leading-relaxed">
            Uzman ekibimizle tanışın, size özel premium hizmetlerimizi keşfedin ve 
            kendinizi şımartmak için hemen randevu alın.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
            <Button 
              onClick={handleBookingClick}
              className="bg-white text-pink-600 hover:bg-pink-50 px-12 py-6 text-2xl font-bold flex items-center space-x-3 shadow-professional-lg hover:shadow-professional-xl transition-all duration-500 hover-lift rounded-2xl"
            >
              <Calendar size={28} />
              <span>Hemen Randevu Al</span>
            </Button>
            
            <Button 
              variant="outline"
              className="border-2 border-white text-white hover:bg-white hover:text-pink-600 px-12 py-6 text-2xl font-bold flex items-center space-x-3 transition-all duration-500 hover-lift rounded-2xl"
            >
              <Phone size={28} />
              <span>Bizi Arayın</span>
            </Button>
          </div>
        </div>
        
        {/* İletişim Bilgileri */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
          <div className="flex flex-col items-center animate-fade-in">
            <div className="w-20 h-20 glass rounded-3xl flex items-center justify-center mb-6 shadow-professional">
              <Phone size={32} className="text-white" />
            </div>
            <h4 className="text-white font-bold text-2xl mb-3">Telefon</h4>
            <p className="text-pink-100 text-xl font-medium">+90 (212) 555 0123</p>
          </div>
          
          <div className="flex flex-col items-center animate-fade-in">
            <div className="w-20 h-20 glass rounded-3xl flex items-center justify-center mb-6 shadow-professional">
              <MapPin size={32} className="text-white" />
            </div>
            <h4 className="text-white font-bold text-2xl mb-3">Adres</h4>
            <p className="text-pink-100 text-xl font-medium">Nişantaşı, İstanbul</p>
          </div>
          
          <div className="flex flex-col items-center animate-fade-in">
            <div className="w-20 h-20 glass rounded-3xl flex items-center justify-center mb-6 shadow-professional">
              <Calendar size={32} className="text-white" />
            </div>
            <h4 className="text-white font-bold text-2xl mb-3">Çalışma Saatleri</h4>
            <p className="text-pink-100 text-xl font-medium">Pzt-Cum: 09:00-20:00</p>
            <p className="text-pink-100 text-xl font-medium">Cmt-Paz: 10:00-18:00</p>
          </div>
        </div>
        
        {/* Alt kısım */}
        <div className="text-center mt-16 pt-12 border-t-2 border-white border-opacity-30">
          <div className="glass px-8 py-4 rounded-2xl inline-block shadow-professional animate-pulse">
            <p className="text-pink-100 text-2xl font-bold">
              ✨ İlk randevunuzda %20 indirim fırsatını kaçırmayın! ✨
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;