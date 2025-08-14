import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from 'sonner';
import { useAuth, useGuestOnly } from '@/hooks/useAuth';

const Login: React.FC = () => {
  useGuestOnly(); // Redirect if already authenticated
  
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: ''
  });
  
  const { login, register, loginLoading, registerLoading, loginError, registerError } = useAuth();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (isLogin) {
        if (!formData.email || !formData.password) {
          toast.error('Lütfen e-posta ve şifre alanlarını doldurun');
          return;
        }
        await login({ email: formData.email, password: formData.password });
      } else {
        if (!formData.name || !formData.email || !formData.phone || !formData.password) {
          toast.error('Lütfen tüm alanları doldurun');
          return;
        }
        await register({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password
        });
      }
    } catch (error) {
      // Error handling is done in useAuth hook
    }
  };

  return (
    <div className="min-h-screen bg-secondary-gradient flex items-center justify-center p-4 relative overflow-hidden">
      {/* Enhanced Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-40 h-40 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-56 h-56 bg-gradient-to-r from-purple-400 to-violet-400 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-10 w-32 h-32 bg-gradient-to-r from-indigo-400 to-blue-400 rounded-full blur-2xl animate-pulse delay-2000"></div>
      </div>
      
      <div className="w-full max-w-lg relative z-10">
        {/* Enhanced Logo */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-professional-gradient rounded-3xl flex items-center justify-center shadow-professional-lg">
              <span className="text-white font-bold text-3xl font-display">Z</span>
            </div>
            <div>
              <h1 className="text-5xl font-bold font-display bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Z-Beauty
              </h1>
              <p className="text-gray-500 font-medium tracking-wide">Premium Beauty Experience</p>
            </div>
          </div>
          <p className="text-xl text-gray-700 font-medium">
            {isLogin ? 'Hesabınıza giriş yapın' : 'Yeni hesap oluşturun'}
          </p>
        </div>

        <Card className="glass border-professional shadow-professional-lg p-8 animate-scale-in">
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="animate-slide-up">
                <label className="block text-base font-semibold text-gray-800 mb-3">
                  Ad Soyad
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" size={20} />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-pink-500/20 focus:border-pink-500 transition-all duration-300 text-lg font-medium hover:border-gray-300 shadow-professional"
                    placeholder="Adınızı ve soyadınızı girin"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            <div className="animate-slide-up">
              <label className="block text-base font-semibold text-gray-800 mb-3">
                E-posta
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" size={20} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-pink-500/20 focus:border-pink-500 transition-all duration-300 text-lg font-medium hover:border-gray-300 shadow-professional"
                  placeholder="E-posta adresinizi girin"
                  required
                />
              </div>
            </div>

            {!isLogin && (
              <div className="animate-slide-up">
                <label className="block text-base font-semibold text-gray-800 mb-3">
                  Telefon
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" size={20} />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-pink-500/20 focus:border-pink-500 transition-all duration-300 text-lg font-medium hover:border-gray-300 shadow-professional"
                    placeholder="Telefon numaranızı girin"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            <div className="animate-slide-up">
              <label className="block text-base font-semibold text-gray-800 mb-3">
                Şifre
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full pl-12 pr-14 py-4 border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-pink-500/20 focus:border-pink-500 transition-all duration-300 text-lg font-medium hover:border-gray-300 shadow-professional"
                  placeholder="Şifrenizi girin"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors duration-200 hover-lift"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loginLoading || registerLoading}
              className="w-full bg-professional-gradient hover:shadow-professional-lg py-5 font-bold text-xl rounded-2xl transition-all duration-300 hover-lift mt-8 animate-scale-in"
            >
              {(loginLoading || registerLoading) ? (
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-lg">{isLogin ? 'Giriş yapılıyor...' : 'Hesap oluşturuluyor...'}</span>
                </div>
              ) : (
                <span className="tracking-wide">{isLogin ? 'Giriş Yap' : 'Hesap Oluştur'}</span>
              )}
            </Button>
            
            {/* Error Messages */}
            {(loginError || registerError) && (
              <div className="mt-6 p-4 glass border-2 border-red-200 rounded-2xl shadow-professional animate-scale-in">
                <p className="text-red-600 text-base font-medium">{loginError || registerError}</p>
              </div>
            )}
          </form>

          <div className="mt-8 text-center animate-fade-in">
            <p className="text-gray-700 text-lg font-medium">
              {isLogin ? 'Hesabınız yok mu?' : 'Zaten hesabınız var mı?'}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="ml-2 text-pink-600 hover:text-pink-700 font-bold transition-all duration-300 hover-lift text-lg"
              >
                {isLogin ? 'Hesap Oluştur' : 'Giriş Yap'}
              </button>
            </p>
          </div>

          {isLogin && (
            <div className="mt-6 text-center animate-fade-in">
              <Link 
                to="/"
                className="text-base text-gray-600 hover:text-gray-800 transition-all duration-300 hover-lift font-medium"
              >
                ← Ana sayfaya dön
              </Link>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Login;