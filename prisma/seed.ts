import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seed verileri oluşturuluyor...");

  // Admin kullanıcı oluştur
  const admin = await prisma.user.upsert({
    where: { email: "admin@eticaret.com" },
    update: {},
    create: {
      email: "admin@eticaret.com",
      name: "Admin",
      password: hashSync("admin123", 12),
      role: "ADMIN",
      phone: "05551234567",
    },
  });
  console.log("👤 Admin oluşturuldu:", admin.email);

  // Demo kullanıcı
  const user = await prisma.user.upsert({
    where: { email: "demo@eticaret.com" },
    update: {},
    create: {
      email: "demo@eticaret.com",
      name: "Demo Kullanıcı",
      password: hashSync("demo123", 12),
      role: "USER",
      phone: "05559876543",
      address: "Atatürk Cad. No:1",
      city: "İstanbul",
    },
  });
  console.log("👤 Demo kullanıcı oluşturuldu:", user.email);

  // Kategoriler
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: "elektronik" },
      update: {},
      create: {
        name: "Elektronik",
        slug: "elektronik",
        description: "Telefon, bilgisayar ve elektronik ürünler",
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=400&auto=format&fit=crop",
      },
    }),
    prisma.category.upsert({
      where: { slug: "giyim" },
      update: {},
      create: {
        name: "Giyim",
        slug: "giyim",
        description: "Kadın, erkek ve çocuk giyim ürünleri",
        image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?q=80&w=400&auto=format&fit=crop",
      },
    }),
    prisma.category.upsert({
      where: { slug: "ev-yasam" },
      update: {},
      create: {
        name: "Ev & Yaşam",
        slug: "ev-yasam",
        description: "Ev dekorasyon ve yaşam ürünleri",
        image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=400&auto=format&fit=crop",
      },
    }),
    prisma.category.upsert({
      where: { slug: "spor" },
      update: {},
      create: {
        name: "Spor & Outdoor",
        slug: "spor",
        description: "Spor ekipmanları ve outdoor ürünler",
        image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=400&auto=format&fit=crop",
      },
    }),
  ]);
  console.log(`📁 ${categories.length} kategori oluşturuldu`);

  // Ürünler
  const products = await Promise.all([
    // Elektronik
    prisma.product.upsert({
      where: { slug: "kablosuz-kulaklik" },
      update: {},
      create: {
        name: "Premium Kablosuz Kulaklık",
        slug: "kablosuz-kulaklik",
        description:
          "Aktif gürültü engelleme özellikli, 30 saat pil ömrü, premium ses kalitesi. Bluetooth 5.3 destekli kablosuz kulaklık.",
        price: 1299.99,
        comparePrice: 1799.99,
        imagesJson: JSON.stringify([
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop"
        ]),
        stock: 50,
        categoryId: categories[0].id,
      },
    }),
    prisma.product.upsert({
      where: { slug: "akilli-saat" },
      update: {},
      create: {
        name: "Akıllı Saat Pro",
        slug: "akilli-saat",
        description:
          "Sağlık takibi, GPS, su geçirmez tasarım. AMOLED ekran, 7 gün pil ömrü.",
        price: 2499.99,
        comparePrice: 3199.99,
        imagesJson: JSON.stringify([
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop"
        ]),
        stock: 30,
        categoryId: categories[0].id,
      },
    }),
    prisma.product.upsert({
      where: { slug: "bluetooth-hoparlor" },
      update: {},
      create: {
        name: "Taşınabilir Bluetooth Hoparlör",
        slug: "bluetooth-hoparlor",
        description: "360° ses, su geçirmez IPX7, 20 saat pil ömrü. Kompakt ve güçlü.",
        price: 899.99,
        imagesJson: JSON.stringify([
          "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=600&auto=format&fit=crop"
        ]),
        stock: 75,
        categoryId: categories[0].id,
      },
    }),
    // Giyim
    prisma.product.upsert({
      where: { slug: "slim-fit-gomlek" },
      update: {},
      create: {
        name: "Slim Fit Oxford Gömlek",
        slug: "slim-fit-gomlek",
        description: "Premium pamuklu kumaş, slim fit kesim. Günlük ve iş yaşamı için ideal.",
        price: 449.99,
        comparePrice: 599.99,
        imagesJson: JSON.stringify([
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=600&auto=format&fit=crop"
        ]),
        stock: 100,
        categoryId: categories[1].id,
      },
    }),
    prisma.product.upsert({
      where: { slug: "deri-ceket" },
      update: {},
      create: {
        name: "Hakiki Deri Ceket",
        slug: "deri-ceket",
        description: "El yapımı, hakiki kuzu derisi. Zamansız bir klasik.",
        price: 3999.99,
        comparePrice: 5499.99,
        imagesJson: JSON.stringify([
          "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600&auto=format&fit=crop"
        ]),
        stock: 15,
        categoryId: categories[1].id,
      },
    }),
    // Ev & Yaşam
    prisma.product.upsert({
      where: { slug: "aromaterapi-mum" },
      update: {},
      create: {
        name: "Lüks Aromaterapi Mum Seti",
        slug: "aromaterapi-mum",
        description: "Doğal soya mumu, 3'lü set. Lavanta, vanilya ve okyanus esintisi.",
        price: 349.99,
        imagesJson: JSON.stringify([
          "https://images.unsplash.com/photo-1603006905003-be475563bc59?q=80&w=600&auto=format&fit=crop"
        ]),
        stock: 200,
        categoryId: categories[2].id,
      },
    }),
    prisma.product.upsert({
      where: { slug: "seramik-vazo" },
      update: {},
      create: {
        name: "El Yapımı Seramik Vazo",
        slug: "seramik-vazo",
        description: "Minimalist tasarım, el yapımı seramik. Her ortama uyum sağlar.",
        price: 599.99,
        imagesJson: JSON.stringify([
          "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?q=80&w=600&auto=format&fit=crop"
        ]),
        stock: 40,
        categoryId: categories[2].id,
      },
    }),
    // Spor
    prisma.product.upsert({
      where: { slug: "yoga-mati" },
      update: {},
      create: {
        name: "Premium Yoga Matı",
        slug: "yoga-mati",
        description: "6mm kalınlık, kaymaz yüzey, taşıma kayışı dahil. Doğal kauçuk.",
        price: 699.99,
        comparePrice: 899.99,
        imagesJson: JSON.stringify([
          "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?q=80&w=600&auto=format&fit=crop"
        ]),
        stock: 60,
        categoryId: categories[3].id,
      },
    }),
  ]);
  console.log(`📦 ${products.length} ürün oluşturuldu`);

  console.log("✅ Seed tamamlandı!");
}

main()
  .catch((e) => {
    console.error("❌ Seed hatası:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
