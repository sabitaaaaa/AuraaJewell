import {
  AppError,
  EXCHANGES,
  ROUTING_KEYS,
  cacheDel,
  cacheGet,
  cacheSet,
  publishEvent,
} from '@aura-gems/shared';
import { v2 as cloudinary } from 'cloudinary';
import { ProductRepository, ProductFilters } from '../repositories/product.repository';
import { prisma } from '../lib/prisma';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export class ProductService {
  constructor(private repo = new ProductRepository()) {}

  async list(filters: ProductFilters, page = 1, limit = 20, sortBy?: string, sortOrder?: 'asc' | 'desc') {
    const cacheKey = `products:list:${JSON.stringify({ filters, page, limit, sortBy, sortOrder })}`;
    const cached = await cacheGet<{ items: unknown[]; total: number }>(cacheKey);
    if (cached) return { ...cached, page, limit, totalPages: Math.ceil(cached.total / limit) };

    const result = await this.repo.findMany(filters, page, limit, sortBy, sortOrder);
    const response = { ...result, page, limit, totalPages: Math.ceil(result.total / limit) };
    await cacheSet(cacheKey, result, 120);
    return response;
  }

  async getById(id: string) {
    const cacheKey = `products:${id}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const product = await this.repo.findById(id);
    if (!product || !product.isActive) throw new AppError(404, 'Product not found');
    await cacheSet(cacheKey, product, 300);
    return product;
  }

  async getBySlug(slug: string) {
    const product = await this.repo.findBySlug(slug);
    if (!product || !product.isActive) throw new AppError(404, 'Product not found');
    return product;
  }

  async create(data: {
    name: string;
    slug: string;
    description: string;
    price: number;
    sku: string;
    categoryId: string;
    images?: string[];
    metalType?: string;
    gemstone?: string;
    weight?: number;
    purity?: string;
    tags?: string[];
    quantity?: number;
  }) {
    const product = await this.repo.create({
      ...data,
      images: data.images || [],
      tags: data.tags || [],
      inventory: {
        create: {
          quantity: data.quantity ?? 0,
          lowStockThreshold: 5,
        },
      },
    });

    await cacheDel('products:list:*');
    await publishEvent(EXCHANGES.PRODUCTS, ROUTING_KEYS.PRODUCT_CREATED, {
      productId: product.id,
      name: product.name,
    });

    return product;
  }

  async update(id: string, data: Record<string, unknown>) {
    const product = await this.repo.update(id, data as never);
    await cacheDel(`products:${id}`);
    await cacheDel('products:list:*');
    return product;
  }

  async updateInventory(productId: string, quantity: number, reserved?: number) {
    const inv = await prisma.inventory.upsert({
      where: { productId },
      update: {
        quantity,
        ...(reserved !== undefined && { reserved }),
        lastRestocked: new Date(),
      },
      create: { productId, quantity, reserved: reserved ?? 0 },
    });

    const available = inv.quantity - inv.reserved;
    if (available <= inv.lowStockThreshold) {
      const product = await this.repo.findById(productId);
      await publishEvent(EXCHANGES.PRODUCTS, ROUTING_KEYS.PRODUCT_LOW_STOCK, {
        productId,
        name: product?.name,
        currentStock: available,
        threshold: inv.lowStockThreshold,
      });
    }

    await cacheDel(`products:${productId}`);
    return inv;
  }

  async reserveStock(productId: string, quantity: number): Promise<boolean> {
    const inv = await prisma.inventory.findUnique({ where: { productId } });
    if (!inv) return false;
    const available = inv.quantity - inv.reserved;
    if (available < quantity) return false;

    await prisma.inventory.update({
      where: { productId },
      data: { reserved: { increment: quantity } },
    });
    return true;
  }

  async releaseStock(productId: string, quantity: number) {
    await prisma.inventory.update({
      where: { productId },
      data: { reserved: { decrement: quantity } },
    });
  }

  async confirmStock(productId: string, quantity: number) {
    await prisma.inventory.update({
      where: { productId },
      data: {
        quantity: { decrement: quantity },
        reserved: { decrement: quantity },
      },
    });
  }

  async uploadImage(buffer: Buffer, folder = 'aura-gems/products') {
    return new Promise<string>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'image' },
        (err, result) => {
          if (err || !result) reject(err || new Error('Upload failed'));
          else resolve(result.secure_url);
        }
      );
      stream.end(buffer);
    });
  }

  async getRecommendations(productId?: string) {
    return this.repo.getRecommendations(productId);
  }

  async updateGoldPrice() {
    // Simulated gold price API - replace with real API in production
    const basePrice = 65 + Math.random() * 5;
    const record = await prisma.goldPrice.create({
      data: { pricePerGram: Math.round(basePrice * 100) / 100, source: 'simulated' },
    });
    return record;
  }

  async getLatestGoldPrice() {
    return prisma.goldPrice.findFirst({ orderBy: { fetchedAt: 'desc' } });
  }

  async validateCoupon(code: string, orderTotal: number) {
    const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (!coupon || !coupon.isActive) throw new AppError(400, 'Invalid coupon');
    if (new Date() < coupon.validFrom || new Date() > coupon.validUntil) {
      throw new AppError(400, 'Coupon expired');
    }
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      throw new AppError(400, 'Coupon usage limit reached');
    }
    if (coupon.minOrderValue && orderTotal < coupon.minOrderValue) {
      throw new AppError(400, `Minimum order value is ${coupon.minOrderValue}`);
    }

    const discount =
      coupon.discountType === 'PERCENTAGE'
        ? (orderTotal * coupon.discountValue) / 100
        : coupon.discountValue;

    return { coupon, discount: Math.min(discount, orderTotal) };
  }
}
