# Z-Beauty Güzellik Salonu Yönetim Sistemi - Ürün Gereksinim Dokümantasyonu

## 1. Ürün Genel Bakış
Z-Beauty, güzellik salonları için kapsamlı bir dijital yönetim sistemidir. Müşterilerin online randevu alabilmesi, hizmet seçimi yapabilmesi ve ödemelerini gerçekleştirebilmesi için web sitesi ve mobil uygulama sunar.
Sistem, salon sahiplerinin işletmelerini profesyonel bir şekilde yönetebilmeleri için güçlü bir admin paneli ile desteklenir. Randevu beklemesi ve manuel ödeme süreçlerini ortadan kaldırarak modern ve otomatik bir çözüm sunar.
Hedef pazar güzellik salonları olup, hazır sistem satışı modeli ile hızlı büyüme hedeflenmektedir.

## 2. Temel Özellikler

### 2.1 Kullanıcı Rolleri
| Rol | Kayıt Yöntemi | Temel Yetkiler |
|-----|---------------|----------------|
| Müşteri | Email/telefon ile kayıt | Randevu alma, hizmet seçimi, ödeme yapma |
| Salon Sahibi/Admin | Sistem tarafından oluşturulan hesap | Tüm yönetim işlemleri, raporlama, ayarlar |
| Çalışan | Admin tarafından ekleme | Kendi randevularını görme, müsaitlik ayarlama |

### 2.2 Özellik Modülü
Z-Beauty gereksinimlerimiz aşağıdaki ana sayfalardan oluşmaktadır:
1. **Ana Sayfa**: salon tanıtımı, hizmet kategorileri, hızlı randevu alma.
2. **Hizmetler Sayfası**: detaylı hizmet listesi, fiyatlar, süre bilgileri.
3. **Randevu Alma Sayfası**: hizmet seçimi, çalışan seçimi, tarih-saat seçimi, ödeme.
4. **Müşteri Profili**: randevu geçmişi, kişisel bilgiler, favori hizmetler.
5. **Admin Panel**: randevu yönetimi, hizmet yönetimi, çalışan yönetimi, raporlar.
6. **Çalışan Paneli**: kişisel randevu takvimi, müsaitlik ayarları.
7. **Ödeme Sayfası**: güvenli online ödeme, fatura oluşturma.

### 2.3 Sayfa Detayları
| Sayfa Adı | Modül Adı | Özellik Açıklaması |
|-----------|-----------|--------------------|
| Ana Sayfa | Hero Bölümü | Salon logosu, slogan, ana hizmet kategorileri gösterimi |
| Ana Sayfa | Hızlı Randevu | Popüler hizmetler için tek tıkla randevu alma |
| Ana Sayfa | Salon Bilgileri | Adres, telefon, çalışma saatleri, sosyal medya linkleri |
| Hizmetler Sayfası | Hizmet Kategorileri | Saç, cilt, makyaj, nail art kategorilerinde hizmet listeleme |
| Hizmetler Sayfası | Hizmet Detayları | Her hizmet için açıklama, süre, fiyat, çalışan bilgisi |
| Hizmetler Sayfası | Filtreleme | Fiyat, süre, kategori bazında filtreleme |
| Randevu Alma Sayfası | Hizmet Seçimi | Çoklu hizmet seçimi, toplam süre ve fiyat hesaplama |
| Randevu Alma Sayfası | Çalışan Seçimi | Seçilen hizmetleri yapabilen çalışanları listeleme |
| Randevu Alma Sayfası | Tarih-Saat Seçimi | Müsait tarih ve saatleri gösterme, çakışma kontrolü |
| Müşteri Profili | Randevu Geçmişi | Geçmiş randevular, iptal/değişiklik seçenekleri |
| Müşteri Profili | Kişisel Bilgiler | Profil düzenleme, iletişim bilgileri güncelleme |
| Müşteri Profili | Favori Hizmetler | Sık kullanılan hizmetleri kaydetme ve hızlı erişim |
| Admin Panel | Randevu Yönetimi | Tüm randevuları görme, düzenleme, iptal etme |
| Admin Panel | Hizmet Yönetimi | Hizmet ekleme, düzenleme, silme, fiyat güncelleme |
| Admin Panel | Çalışan Yönetimi | Çalışan ekleme, izin günleri, çalışma saatleri ayarlama |
| Admin Panel | Raporlama | Gelir raporları, popüler hizmetler, müşteri analizi |
| Çalışan Paneli | Randevu Takvimi | Kişisel randevu takvimi, günlük/haftalık görünüm |
| Çalışan Paneli | Müsaitlik Ayarları | Çalışma saatleri, izin günleri, özel durumlar |
| Ödeme Sayfası | Ödeme Yöntemleri | Kredi kartı, banka kartı, online ödeme seçenekleri |
| Ödeme Sayfası | Fatura Oluşturma | Otomatik fatura oluşturma ve email gönderimi |

## 3. Temel Süreç
Müşteri akışı: Müşteri ana sayfadan hizmetleri inceler, randevu alma sayfasında hizmet ve çalışan seçer, uygun tarih-saati belirler ve ödeme yaparak randevusunu tamamlar. Randevu onayı email ve SMS ile gönderilir.

Admin akışı: Salon sahibi admin panelinden hizmetleri yönetir, çalışan bilgilerini günceller, randevuları takip eder ve detaylı raporları inceler. Tatil günleri ve özel durumları takvimde işaretler.

Çalışan akışı: Çalışanlar kendi panellerinden randevularını görür, müsaitlik durumlarını günceller ve müşteri notlarını inceler.

```mermaid
graph TD
  A[Ana Sayfa] --> B[Hizmetler Sayfası]
  A --> C[Randevu Alma Sayfası]
  B --> C
  C --> D[Ödeme Sayfası]
  D --> E[Müşteri Profili]
  A --> F[Admin Panel]
  A --> G[Çalışan Paneli]
  F --> H[Raporlar]
```

## 4. Kullanıcı Arayüzü Tasarımı
### 4.1 Tasarım Stili
- Ana renkler: Pembe tonları (#FF69B4, #FFB6C1) ve beyaz (#FFFFFF)
- İkincil renkler: Altın detaylar (#FFD700) ve koyu gri (#333333)
- Buton stili: Yuvarlatılmış köşeli, gradient efektli, hover animasyonlu
- Font: Modern sans-serif (Poppins, Montserrat), başlıklar 24-32px, metin 14-16px
- Layout stili: Card tabanlı tasarım, üst navigasyon menüsü, responsive grid sistem
- İkon stili: Minimalist line iconlar, güzellik temalı emojiler (💄, ✨, 💅)

### 4.2 Sayfa Tasarım Genel Bakışı
| Sayfa Adı | Modül Adı | UI Elementleri |
|-----------|-----------|----------------|
| Ana Sayfa | Hero Bölümü | Büyük background görseli, merkezi logo, gradient overlay, CTA butonları |
| Ana Sayfa | Hizmet Kategorileri | 4 sütunlu grid, hover efektli kartlar, kategori iconları |
| Hizmetler Sayfası | Hizmet Listesi | Filtreleme sidebar, kart tabanlı hizmet gösterimi, fiyat etiketleri |
| Randevu Alma Sayfası | Adım Göstergesi | Progress bar, 4 adımlı süreç, next/previous butonları |
| Admin Panel | Dashboard | Widget tabanlı layout, grafik gösterimleri, hızlı erişim butonları |
| Çalışan Paneli | Takvim Görünümü | Full calendar entegrasyonu, drag-drop özelliği, renk kodlaması |
| Ödeme Sayfası | Ödeme Formu | Güvenlik ikonları, SSL sertifikası gösterimi, kart input maskeleme |

### 4.3 Responsive Tasarım
Mobile-first yaklaşımla tasarlanacak, tablet ve desktop için optimize edilecek. Touch interaction için büyük butonlar ve kolay navigasyon sağlanacak. Mobil uygulamada native özellikler (push notification, kamera erişimi) entegre edilecek.