import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Instagram, Facebook, Twitter, Clock } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-20 w-64 h-64 bg-pink-500 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-purple-500 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Logo ve Açıklama */}
          <div className="lg:col-span-1 animate-fade-in">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-professional-gradient rounded-2xl flex items-center justify-center mr-4 shadow-professional">
                <span className="text-2xl font-bold text-white">Z</span>
              </div>
              <h3 className="text-3xl font-bold font-display bg-professional-gradient bg-clip-text text-transparent">
                Z-Beauty
              </h3>
            </div>
            <p className="text-gray-300 mb-6 leading-relaxed text-lg font-medium">
              💎 Premium güzellik deneyimi sunan, müşteri memnuniyetini ön planda tutan lüks güzellik salonu.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-12 h-12 bg-gray-800 rounded-2xl flex items-center justify-center text-gray-400 hover:text-pink-400 hover:bg-pink-500/20 transition-all duration-300 hover-lift shadow-professional">
                <Instagram size={24} />
              </a>
              <a href="#" className="w-12 h-12 bg-gray-800 rounded-2xl flex items-center justify-center text-gray-400 hover:text-pink-400 hover:bg-pink-500/20 transition-all duration-300 hover-lift shadow-professional">
                <Facebook size={24} />
              </a>
              <a href="#" className="w-12 h-12 bg-gray-800 rounded-2xl flex items-center justify-center text-gray-400 hover:text-pink-400 hover:bg-pink-500/20 transition-all duration-300 hover-lift shadow-professional">
                <Twitter size={24} />
              </a>
            </div>
          </div>

          {/* Hızlı Linkler */}
          <div className="animate-fade-in" style={{animationDelay: '200ms'}}>
            <h4 className="text-2xl font-bold font-display mb-6 text-white">🔗 Hızlı Linkler</h4>
            <ul className="space-y-4">
              <li>
                <Link to="/" className="text-gray-300 hover:text-pink-400 transition-all duration-300 text-lg font-medium hover-lift inline-block">
                  🏠 Ana Sayfa
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-gray-300 hover:text-pink-400 transition-all duration-300 text-lg font-medium hover-lift inline-block">
                  ✨ Hizmetlerimiz
                </Link>
              </li>
              <li>
                <Link to="/booking" className="text-gray-300 hover:text-pink-400 transition-all duration-300 text-lg font-medium hover-lift inline-block">
                  📅 Randevu Al
                </Link>
              </li>
              <li>
                <Link to="/profile" className="text-gray-300 hover:text-pink-400 transition-all duration-300 text-lg font-medium hover-lift inline-block">
                  👤 Profil
                </Link>
              </li>
            </ul>
          </div>

          {/* Hizmetler */}
          <div className="animate-fade-in" style={{animationDelay: '400ms'}}>
            <h4 className="text-2xl font-bold font-display mb-6 text-white">💅 Premium Hizmetler</h4>
            <ul className="space-y-4">
              <li className="text-gray-300 text-lg font-medium flex items-center">
                <span className="w-2 h-2 bg-pink-400 rounded-full mr-3"></span>
                Saç Kesimi & Şekillendirme
              </li>
              <li className="text-gray-300 text-lg font-medium flex items-center">
                <span className="w-2 h-2 bg-pink-400 rounded-full mr-3"></span>
                Makyaj & Güzellik
              </li>
              <li className="text-gray-300 text-lg font-medium flex items-center">
                <span className="w-2 h-2 bg-pink-400 rounded-full mr-3"></span>
                Cilt Bakımı
              </li>
              <li className="text-gray-300 text-lg font-medium flex items-center">
                <span className="w-2 h-2 bg-pink-400 rounded-full mr-3"></span>
                Nail Art
              </li>
              <li className="text-gray-300 text-lg font-medium flex items-center">
                <span className="w-2 h-2 bg-pink-400 rounded-full mr-3"></span>
                Kaş & Kirpik
              </li>
            </ul>
          </div>

          {/* İletişim */}
          <div className="animate-fade-in" style={{animationDelay: '600ms'}}>
            <h4 className="text-2xl font-bold font-display mb-6 text-white">📞 İletişim</h4>
            <div className="space-y-5">
              <div className="flex items-center space-x-4 p-3 bg-gray-800/50 rounded-2xl hover-lift transition-all duration-300">
                <div className="w-10 h-10 bg-pink-500/20 rounded-xl flex items-center justify-center">
                  <Phone size={20} className="text-pink-400" />
                </div>
                <span className="text-gray-300 text-lg font-medium">+90 (212) 555 0123</span>
              </div>
              <div className="flex items-center space-x-4 p-3 bg-gray-800/50 rounded-2xl hover-lift transition-all duration-300">
                <div className="w-10 h-10 bg-pink-500/20 rounded-xl flex items-center justify-center">
                  <Mail size={20} className="text-pink-400" />
                </div>
                <span className="text-gray-300 text-lg font-medium">info@z-beauty.com</span>
              </div>
              <div className="flex items-center space-x-4 p-3 bg-gray-800/50 rounded-2xl hover-lift transition-all duration-300">
                <div className="w-10 h-10 bg-pink-500/20 rounded-xl flex items-center justify-center">
                  <MapPin size={20} className="text-pink-400" />
                </div>
                <span className="text-gray-300 text-lg font-medium">Nişantaşı, İstanbul</span>
              </div>
              <div className="flex items-start space-x-4 p-3 bg-gray-800/50 rounded-2xl hover-lift transition-all duration-300">
                <div className="w-10 h-10 bg-pink-500/20 rounded-xl flex items-center justify-center">
                  <Clock size={20} className="text-pink-400" />
                </div>
                <div className="text-gray-300 text-lg font-medium">
                  <div>Pzt-Cum: 09:00-20:00</div>
                  <div>Cmt-Paz: 10:00-18:00</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Alt Kısım */}
        <div className="border-t border-pink-500/20 pt-8 mt-8 animate-fade-in" style={{animationDelay: '800ms'}}>
          <div className="flex flex-col lg:flex-row justify-between items-center space-y-6 lg:space-y-0">
            <div className="text-gray-300 text-lg font-medium flex items-center">
              <span className="text-2xl mr-2">💎</span>
              © 2024 Z-Beauty. Premium Beauty Experience - Tüm hakları saklıdır.
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-base">
              <Link to="/privacy" className="text-gray-400 hover:text-pink-400 transition-all duration-300 font-medium hover-lift px-3 py-1 rounded-lg hover:bg-pink-500/10">
                🔒 Gizlilik Politikası
              </Link>
              <Link to="/terms" className="text-gray-400 hover:text-pink-400 transition-all duration-300 font-medium hover-lift px-3 py-1 rounded-lg hover:bg-pink-500/10">
                📋 Kullanım Şartları
              </Link>
              <Link to="/kvkk" className="text-gray-400 hover:text-pink-400 transition-all duration-300 font-medium hover-lift px-3 py-1 rounded-lg hover:bg-pink-500/10">
                🛡️ KVKK
              </Link>
            </div>
            <div className="flex space-x-4 text-base">
              <Link to="/admin-login" className="text-gray-400 hover:text-pink-400 transition-all duration-300 font-medium hover-lift px-4 py-2 rounded-xl bg-gray-800/50 hover:bg-pink-500/20 border border-gray-700 hover:border-pink-500/50">
                👑 Admin Girişi
              </Link>
              <Link to="/staff-login" className="text-gray-400 hover:text-pink-400 transition-all duration-300 font-medium hover-lift px-4 py-2 rounded-xl bg-gray-800/50 hover:bg-pink-500/20 border border-gray-700 hover:border-pink-500/50">
                👥 Personel Girişi
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;