import React from 'react';
import { Star, Quote } from 'lucide-react';

const TestimonialsSection: React.FC = () => {
  const testimonials = [
    {
      id: 1,
      name: 'Elif Kaya',
      role: 'Müşteri',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=happy%20beautiful%20woman%20customer%20portrait&image_size=square',
      rating: 5,
      comment: 'Z-Beauty\'de aldığım hizmet gerçekten mükemmeldi. Personel çok profesyonel ve güler yüzlü. Kesinlikle tavsiye ederim!'
    },
    {
      id: 2,
      name: 'Zeynep Demir',
      role: 'Düzenli Müşteri',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=satisfied%20woman%20beauty%20salon%20customer&image_size=square',
      rating: 5,
      comment: 'Randevu alma sistemi çok pratik. Online ödeme yapabilmek büyük kolaylık. Hizmet kalitesi de harika!'
    },
    {
      id: 3,
      name: 'Ayşe Yılmaz',
      role: 'VIP Müşteri',
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20woman%20beauty%20salon%20happy%20customer&image_size=square',
      rating: 5,
      comment: 'Yıllardır farklı salonlara gittim ama Z-Beauty kadar memnun kaldığım yer olmamıştı. Teşekkürler!'
    }
  ];

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={16}
        className={`${index < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <section className="py-24 bg-gradient-to-br from-pink-50 via-white to-purple-50 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-5xl md:text-6xl font-bold font-display text-gray-900 mb-6">
            Müşteri <span className="professional-gradient bg-clip-text text-transparent">Yorumları</span>
          </h2>
          <p className="text-2xl text-gray-700 max-w-4xl mx-auto font-medium leading-relaxed">
            Müşterilerimizin deneyimlerini dinleyin ve neden Z-Beauty'yi tercih ettiklerini öğrenin.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {testimonials.map((testimonial, index) => (
            <div 
              key={testimonial.id}
              className="glass rounded-3xl p-8 border-professional shadow-professional hover:shadow-professional-lg transition-all duration-500 hover-lift relative animate-fade-in"
              style={{animationDelay: `${index * 200}ms`}}
            >
              <div className="absolute top-6 right-6">
                <Quote size={32} className="text-pink-400" />
              </div>
              
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 rounded-2xl overflow-hidden mr-4 shadow-professional">
                  <img 
                    src={testimonial.image} 
                    alt={testimonial.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="font-bold text-xl text-gray-900">{testimonial.name}</h4>
                  <p className="text-gray-600 font-medium">{testimonial.role}</p>
                </div>
              </div>
              
              <div className="flex items-center mb-6">
                {renderStars(testimonial.rating)}
              </div>
              
              <p className="text-gray-800 leading-relaxed text-lg font-medium">
                "{testimonial.comment}"
              </p>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-16">
          <div className="inline-flex items-center space-x-4 glass px-8 py-4 rounded-2xl shadow-professional border-professional">
            <div className="flex items-center space-x-1">
              {renderStars(5)}
            </div>
            <span className="text-2xl font-bold text-gray-900">4.9/5</span>
            <span className="text-lg text-gray-600 font-medium">• 500+ değerlendirme</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;