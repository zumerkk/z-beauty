import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Settings, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from 'sonner';

const AdminLogin: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Admin giriş kontrolü
      if (formData.email === 'admin@z-beauty.com' && formData.password === 'admin123') {
        // Admin token'ı localStorage'a kaydet
        localStorage.setItem('admin_token', 'admin-token-' + Date.now());
        localStorage.setItem('user_role', 'admin');
        
        toast.success('Admin girişi başarılı!');
        navigate('/admin');
      } else {
        toast.error('Geçersiz admin bilgileri!');
      }
    } catch (error) {
      toast.error('Giriş sırasında bir hata oluştu!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Geri Dön Butonu */}
        <Link 
          to="/" 
          className="inline-flex items-center text-gray-600 hover:text-pink-600 mb-6 transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Ana Sayfaya Dön
        </Link>

        <Card className="p-8 bg-white/80 backdrop-blur-sm border-0 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Settings className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Admin Paneli
            </h1>
            <p className="text-gray-600">
              Z-Beauty Yönetim Sistemi
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                E-posta Adresi
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                placeholder="admin@z-beauty.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Şifre
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 py-3"
              disabled={isLoading}
            >
              {isLoading ? 'Giriş Yapılıyor...' : 'Admin Girişi'}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 text-center">
              <strong>Demo Giriş Bilgileri:</strong><br />
              E-posta: admin@z-beauty.com<br />
              Şifre: admin123
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminLogin;