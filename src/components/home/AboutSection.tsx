import React from 'react';
import { Heart, Shield, Clock, Award } from 'lucide-react';

const AboutSection: React.FC = () => {
  const features = [
    {
      icon: Heart,
      title: 'Müşteri Odaklı',
      description: 'Her müşterimizin ihtiyaçlarını anlayarak kişiselleştirilmiş hizmet sunuyoruz.'
    },
    {
      icon: Shield,
      title: 'Güvenli & Hijyenik',
      description: 'En yüksek hijyen standartlarında, güvenli ve temiz bir ortam sağlıyoruz.'
    },
    {
      icon: Clock,
      title: 'Zamanında Hizmet',
      description: 'Randevu saatlerinize titizlikle uyuyor, değerli zamanınızı boşa harcatmıyoruz.'
    },
    {
      icon: Award,
      title: 'Uzman Ekip',
      description: 'Alanında uzman, deneyimli ve sürekli kendini geliştiren profesyonel ekibimiz.'
    }
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-white via-pink-50 to-purple-50 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0">
        <div className="absolute top-20 right-10 w-80 h-80 bg-pink-200 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-20 left-10 w-80 h-80 bg-purple-200 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-blob animation-delay-2000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Sol taraf - Görsel */}
          <div className="relative animate-fade-in">
            <div className="relative z-10">
              <img 
                src="https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20luxury%20beauty%20salon%20interior%20pink%20gold%20elegant&image_size=landscape_4_3"
                alt="Z-Beauty Salon Interior"
                className="rounded-3xl shadow-professional-lg w-full h-[500px] object-cover border-professional"
              />
            </div>
            <div className="absolute -bottom-8 -right-8 w-40 h-40 bg-professional-gradient rounded-3xl opacity-30 shadow-professional"></div>
            <div className="absolute -top-8 -left-8 w-32 h-32 bg-gradient-to-r from-yellow-400 to-pink-500 rounded-full opacity-30 shadow-professional"></div>
            <div className="absolute top-1/2 -right-4 w-24 h-24 glass rounded-2xl shadow-professional animate-float"></div>
          </div>
          
          {/* Sağ taraf - İçerik */}
          <div className="animate-slide-up">
            <div className="mb-12">
              <h2 className="text-5xl md:text-6xl font-bold font-display text-gray-900 mb-8">
                Neden <span className="professional-gradient bg-clip-text text-transparent">Z-Beauty</span>?
              </h2>
              <p className="text-2xl text-gray-700 leading-relaxed mb-8 font-medium">
                Z-Beauty olarak, güzellik ve bakım hizmetlerinde mükemmelliği hedefliyoruz. 
                Modern teknoloji ile geleneksel güzellik anlayışını harmanlayarak, 
                size en iyi deneyimi sunmak için çalışıyoruz.
              </p>
              <p className="text-xl text-gray-600 leading-relaxed font-medium">
                Uzman ekibimiz, premium ürünlerimiz ve müşteri memnuniyetine verdiğimiz 
                önemle sektörde fark yaratıyoruz. Her detayı titizlikle planlayarak, 
                kendinizi özel hissedeceğiniz bir ortam yaratıyoruz.
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                
                return (
                  <div key={index} className="flex items-start space-x-4 animate-fade-in" style={{animationDelay: `${index * 150}ms`}}>
                    <div className="w-16 h-16 bg-professional-gradient rounded-2xl flex items-center justify-center flex-shrink-0 shadow-professional">
                      <Icon size={28} className="text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xl text-gray-900 mb-3">
                        {feature.title}
                      </h4>
                      <p className="text-gray-700 leading-relaxed font-medium">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;