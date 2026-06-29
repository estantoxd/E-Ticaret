# 🛍️ Nova Shop - Modern E-Ticaret Platformu

Nova Shop, küçük ve orta ölçekli işletmelerin dijitalleşmesini kolaylaştırmak amacıyla tasarlanmış, uçtan uca modern ve güvenli bir e-ticaret web uygulamasıdır. Proje, Türkiye'deki ödeme alışkanlıklarına uygun olarak **İyzico Checkout Form** entegrasyonuna sahip tam kapsamlı bir sipariş-stok döngüsü barındırmaktadır.

## 🚀 Öne Çıkan Özellikler

### 👤 Müşteri Arayüzü (Responsive & Mobile-First)
* **Dinamik Vitrin:** Öne çıkan ürünler, kategoriler ve özelleştirilmiş kampanya bannerları.
* **Akıllı Filtreleme:** Kategoriye, fiyat aralığına, arama terimlerine göre anlık sunucu taraflı filtreleme (SSR) ve gelişmiş sıralama.
* **Alışveriş Sepeti:** Kullanıcı deneyimini kesintiye uğratmayan, `localStorage` tabanlı istemci taraflı sepet yönetimi.
* **Güvenli Ödeme:** İyzico 3D Secure destekli Checkout Form entegrasyonu.
* **Sipariş Takibi:** Kullanıcıların geçmiş siparişlerini ve güncel kargo durumlarını izleyebileceği panel.

### 🛡️ Yönetici (Admin) Paneli (`/admin`)
* **Dashboard:** Toplam satış tutarı, sipariş adetleri, grafiksel gelir analizi ve son siparişlerin takibi.
* **Ürün Yönetimi:** Zod ve React Hook Form destekli tip güvenli ürün ekleme, düzenleme, silme ve stok takibi.
* **Görsel Yönetimi:** Ürün görselleri için **Cloudinary** API entegrasyonu ile bulut depolama desteği.
* **Kategori Yönetimi:** Kategorileri dinamik olarak oluşturma ve yönetme imkanı.
* **Sipariş Yönetimi:** Sipariş durumlarını (PENDING, PAID, CANCELLED, REFUNDED) anlık güncelleme yetkisi.
* **Güvenlik:** Sadece `ADMIN` rolüne sahip kullanıcıların erişebildiği middleware korumalı rotalar.

### 💳 İyzico Ödeme & Stok Otomasyon Akışı
1. Kullanıcı sepetiyle birlikte ödeme sayfasına geçer ve fatura/teslimat bilgilerini girer.
2. Sipariş veritabanına **`PENDING`** statüsünde kaydedilir ve ürünlerin stokları veritabanında **atomik transaction** ile anında düşürülür.
3. İyzico Checkout Form API çağrılarak kullanıcıya güvenli ödeme ekranı gösterilir.
4. Ödeme başarıyla tamamlandığında İyzico callback URL'e token gönderir. Sistem bu tokenı doğrular, siparişi **`PAID`** statüsüne getirir.
5. **Cron Job Entegrasyonu:** Ödeme aşamasında bırakılan veya başarısız olan siparişler için 30 dakikalık zaman aşımı süresi uygulanır. Her 30 dakikada bir çalışan arka plan göreti (Cron), zaman aşımına uğramış `PENDING` siparişleri iptal eder (`CANCELLED`) ve düşülen stokları güvenli bir şekilde ürün envanterine iade eder.

---

## 📸 Ekran Görüntüleri

### 🏠 Ana Sayfa
![Ana Sayfa](public/screenshots/home.png)

### 🔍 Ürün Listesi & Filtreleme
![Ürün Listesi](public/screenshots/products.png)

### 📊 Yönetici Paneli (Dashboard)
![Yönetici Dashboard](public/screenshots/admin_dashboard.png)

### 📦 Yönetici Ürün Yönetimi
![Yönetici Ürün Yönetimi](public/screenshots/admin_products.png)

---

## 🛠️ Teknolojik Altyapı

* **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS, Lucide React
* **Backend:** Next.js API Routes, NextAuth.js (Session-based Auth)
* **Veritabanı & ORM:** Prisma ORM, SQLite (Yerelde hızlı test için) / PostgreSQL uyumlu şema
* **Ödeme Entegrasyonu:** İyzipay Node.js SDK
* **Medya Yönetimi:** Cloudinary API

---

## 📦 Kurulum ve Çalıştırma

### 1. Depoyu Klonlayın
```bash
git clone https://github.com/kullanici-adi/e-ticaret.git
cd e-ticaret
```

### 2. Bağımlılıkları Yükleyin
```bash
npm install
```

### 3. Çevre Değişkenlerini Tanımlayın
Kök dizinde bir `.env` dosyası oluşturun ve aşağıdaki değişkenleri projenize göre doldurun:
```env
# Database Settings
DATABASE_URL="file:./dev.db"

# Next Auth Settings
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-super-secret-auth-key"

# Iyzico Integration Settings
IYZICO_API_KEY="your-iyzico-api-key"
IYZICO_SECRET_KEY="your-iyzico-secret-key"
IYZICO_BASE_URL="https://sandbox-api.iyzipay.com"

# Cloudinary (Media Upload)
CLOUDINARY_CLOUD_NAME="your-cloudinary-name"
CLOUDINARY_API_KEY="your-cloudinary-key"
CLOUDINARY_API_SECRET="your-cloudinary-secret"

# Cron Settings
CRON_SECRET="your-cron-secret-key"
```

### 4. Veritabanını Hazırlayın ve Seed Edin
Prisma şemasını SQLite veritabanına uygulayın ve mock ürünleri/kullanıcıları içeri aktarın:
```bash
npx prisma db push
npx tsx prisma/seed.ts
```

### 5. Geliştirme Sunucusunu Başlatın
```bash
npm run dev
```
Uygulama tarayıcınızda **[http://localhost:3000](http://localhost:3000)** adresinde çalışacaktır.

---

## 🔑 Test Kullanıcı Bilgileri

Projede test yapabilmeniz için aşağıdaki hazır hesaplar tanımlanmıştır:

* **Müşteri (User) Hesabı:**
  * **E-posta:** `demo@eticaret.com`
  * **Şifre:** `demo123`
* **Yönetici (Admin) Hesabı:**
  * **E-posta:** `admin@eticaret.com`
  * **Şifre:** `admin123`
