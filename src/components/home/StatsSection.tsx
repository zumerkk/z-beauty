import React from 'react';
import { Users, Calendar, Star, Award } from 'lucide-react';

const StatsSection: React.FC = () => {
  const stats = [
    {
      icon: Users,
      number: '2500+',
      label: 'Mutlu Müşteri',
      description: 'Güzellik yolculuğunda bizimle'
    },
    {
      icon: Calendar,
      number: '15000+',
      label: 'Tamamlanan Randevu',
      description: 'Profesyonel hizmet deneyimi'
    },
    {
      icon: Star,
      number: '4.9',
      label: 'Müşteri Memnuniyeti',
      description: '5 üzerinden ortalama puan'
    },
    {
      icon: Award,
      number: '5+',
      label: 'Yıllık Deneyim',
      description: 'Güzellik sektöründe uzmanlık'
    }
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-gray-900 via-purple-900 to-pink-900 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-5xl md:text-7xl font-bold font-display text-white mb-6">
            Rakamlarla <span className="professional-gradient bg-clip-text text-transparent">Z-Beauty</span>
          </h2>
          <p className="text-2xl text-gray-300 max-w-4xl mx-auto font-medium leading-relaxed">
            Müşterilerimizin güvenini kazanmış, sektörde öncü bir güzellik salonu olarak hizmet veriyoruz.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            
            return (
              <div 
                key={index}
                className="text-center p-8 glass border-professional shadow-professional-lg hover:shadow-professional-xl transition-all duration-500 hover-lift animate-fade-in"
                style={{animationDelay: `${index * 200}ms`}}
              >
                <div className="w-24 h-24 bg-professional-gradient rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-professional">
                  <Icon size={40} className="text-white" />
                </div>
                <div className="text-5xl md:text-6xl font-bold font-display text-white mb-4">
                  {stat.number}
                </div>
                <div className="text-2xl font-bold text-pink-300 mb-3">
                  {stat.label}
                </div>
                <div className="text-lg text-gray-300 font-medium">
                  {stat.description}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;