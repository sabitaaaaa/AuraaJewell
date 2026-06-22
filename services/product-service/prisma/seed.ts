import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const categories = [
    { name: 'Rings', slug: 'rings', description: 'Exquisite rings for every occasion' },
    { name: 'Necklaces', slug: 'necklaces', description: 'Elegant necklaces and pendants' },
    { name: 'Earrings', slug: 'earrings', description: 'Stunning earrings collection' },
    { name: 'Bracelets', slug: 'bracelets', description: 'Luxury bracelets and bangles' },
    { name: 'Watches', slug: 'watches', description: 'Premium timepieces' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  const rings = await prisma.category.findUnique({ where: { slug: 'rings' } });
  const necklaces = await prisma.category.findUnique({ where: { slug: 'necklaces' } });

  const products = [
    {
      name: 'Celestial Diamond Ring',
      slug: 'celestial-diamond-ring',
      description: '18K white gold ring featuring a 1.2ct brilliant-cut diamond.',
      price: 4999,
      comparePrice: 5499,
      sku: 'AG-RING-001',
      categoryId: rings!.id,
      images: ['https://images.unsplash.com/photo-1605100804763-247f67b35585?w=800'],
      metalType: 'White Gold',
      gemstone: 'Diamond',
      weight: 4.2,
      purity: '18K',
      tags: ['diamond', 'engagement', 'luxury'],
      isFeatured: true,
      quantity: 15,
    },
    {
      name: 'Empress Sapphire Necklace',
      slug: 'empress-sapphire-necklace',
      description: 'Platinum necklace with Ceylon sapphire centerpiece.',
      price: 8750,
      sku: 'AG-NECK-001',
      categoryId: necklaces!.id,
      images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800'],
      metalType: 'Platinum',
      gemstone: 'Sapphire',
      weight: 12.5,
      purity: '950 Platinum',
      tags: ['sapphire', 'statement', 'luxury'],
      isFeatured: true,
      quantity: 8,
    },
    {
      name: 'Aurora Pearl Earrings',
      slug: 'aurora-pearl-earrings',
      description: 'South Sea pearl drop earrings in rose gold.',
      price: 2890,
      sku: 'AG-EAR-001',
      categoryId: (await prisma.category.findUnique({ where: { slug: 'earrings' } }))!.id,
      images: ['https://images.unsplash.com/photo-1535632066922-ab7c9ab60908?w=800'],
      metalType: 'Rose Gold',
      gemstone: 'Pearl',
      tags: ['pearl', 'elegant'],
      isFeatured: true,
      quantity: 20,
    },
  ];

  for (const p of products) {
    const { quantity, ...productData } = p;
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...productData,
        inventory: { create: { quantity, lowStockThreshold: 5 } },
      },
    });
  }

  await prisma.coupon.upsert({
    where: { code: 'AURA10' },
    update: {},
    create: {
      code: 'AURA10',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minOrderValue: 500,
      maxUses: 1000,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.goldPrice.create({
    data: { pricePerGram: 68.5, source: 'seed' },
  });

  console.log('Product seed completed');
}

main().finally(() => prisma.$disconnect());
