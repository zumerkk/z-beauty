import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, Home, Scissors, User, Settings, Users, LogIn, Menu, X, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import NotificationCenter from '@/components/NotificationCenter';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  
  // Sadece müşteri arayüzü için gerekli linkler
  const navItems = [
    { path: '/', label: 'Ana Sayfa', icon: Home },
    { path: '/services', label: 'Hizmetler', icon: Scissors },
    { path: '/booking', label: 'Randevu Al', icon: Calendar },
    { path: '/profile', label: 'Profil', icon: User }
  ];
  
  return (
    <header className="glass border-b border-white/20 sticky top-0 z-50 backdrop-blur-professional">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-12 h-12 bg-professional-gradient rounded-professional flex items-center justify-center shadow-professional group-hover:shadow-professional-lg transition-all duration-300 group-hover:scale-110">
              <span className="text-white font-bold text-2xl font-display">Z</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold font-display bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Z-Beauty
              </h1>
              <p className="text-sm text-secondary-500 font-medium tracking-wide">Premium Güzellik Salonu</p>
            </div>
          </Link>
          
          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center space-x-3 px-6 py-3 rounded-professional transition-all duration-300 font-semibold relative overflow-hidden group',
                    isActive
                      ? 'bg-professional-gradient text-white shadow-professional border border-white/20'
                      : 'text-secondary-600 hover:text-primary-600 hover:bg-white/80 hover:shadow-professional backdrop-blur-sm'
                  )}
                >
                  <Icon size={20} className={isActive ? 'text-white' : 'text-current'} />
                  <span className="font-semibold tracking-wide">{item.label}</span>
                  
                  {/* Hover effect */}
                  {!isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary-100/50 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"></div>
                  )}
                </Link>
              );
            })}
          </nav>
          
          {/* Login/Profile Section */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {/* Notification Center */}
                <NotificationCenter />
                
                <div className="hidden md:flex items-center space-x-3 px-4 py-2 bg-white/60 rounded-2xl shadow-professional">
                  <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User size={16} className="text-white" />
                  </div>
                  <span className="text-gray-800 font-semibold">{user?.name}</span>
                </div>
                <Button
                  onClick={() => logout()}
                  variant="outline"
                  size="sm"
                  className="flex items-center space-x-2 px-4 py-2 rounded-2xl border-2 border-gray-300 hover:border-pink-500 hover:bg-pink-50 transition-all duration-300 hover-lift"
                >
                  <LogOut size={16} />
                  <span className="font-semibold">Çıkış</span>
                </Button>
              </div>
            ) : (
              <Link to="/login">
                <Button variant="premium" size="lg" className="font-bold tracking-wide">
                  <LogIn size={20} className="mr-2" />
                  Giriş Yap
                </Button>
              </Link>
            )}
          </div>
          
          {/* Mobile Menu Button */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-3 rounded-2xl text-gray-700 hover:text-pink-600 hover:bg-white/60 hover:shadow-professional transition-all duration-300 hover-lift"
          >
            {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>
      
      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-100">
          <div className="px-4 py-2 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    'flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200',
                    isActive
                      ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white'
                      : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50'
                  )}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
          {isAuthenticated && (
            <div className="px-4 py-2 border-t border-gray-200">
              <div className="flex items-center space-x-2 mb-2">
                <User size={20} className="text-pink-600" />
                <span className="text-gray-700 font-medium">{user?.name}</span>
              </div>
              <Button
                onClick={() => {
                  logout();
                  setIsMenuOpen(false);
                }}
                variant="outline"
                size="sm"
                className="w-full flex items-center justify-center space-x-2"
              >
                <LogOut size={16} />
                <span>Çıkış Yap</span>
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;