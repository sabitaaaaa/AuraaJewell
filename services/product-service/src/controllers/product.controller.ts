import { Response, NextFunction } from 'express';
import { z } from 'zod';
import multer from 'multer';
import { AuthRequest } from '../middleware/auth.middleware';
import { ProductService } from '../services/product.service';
import { prisma } from '../lib/prisma';

const service = new ProductService();
export const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

export class ProductController {
  async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const filters = {
        categoryId: req.query.categoryId as string,
        minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
        maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
        metalType: req.query.metalType as string,
        gemstone: req.query.gemstone as string,
        search: req.query.search as string,
        isFeatured: req.query.featured === 'true',
      };
      const result = await service.list(
        filters,
        page,
        limit,
        (req.query.sortBy as string) || 'createdAt',
        (req.query.sortOrder as 'asc' | 'desc') || 'desc'
      );
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  }

  async get(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const product = req.params.slug
        ? await service.getBySlug(req.params.slug)
        : await service.getById(req.params.id);
      res.json({ success: true, data: product });
    } catch (e) {
      next(e);
    }
  }

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const schema = z.object({
        name: z.string(),
        slug: z.string(),
        description: z.string(),
        price: z.number().positive(),
        sku: z.string(),
        categoryId: z.string(),
        images: z.array(z.string()).optional(),
        metalType: z.string().optional(),
        gemstone: z.string().optional(),
        weight: z.number().optional(),
        purity: z.string().optional(),
        tags: z.array(z.string()).optional(),
        quantity: z.number().int().optional(),
      });
      const product = await service.create(schema.parse(req.body));
      res.status(201).json({ success: true, data: product });
    } catch (e) {
      next(e);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const product = await service.update(req.params.id, req.body);
      res.json({ success: true, data: product });
    } catch (e) {
      next(e);
    }
  }

  async remove(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await service.update(req.params.id, { isActive: false });
      res.json({ success: true, message: 'Product deactivated' });
    } catch (e) {
      next(e);
    }
  }

  async uploadImage(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.file) return res.status(400).json({ success: false, message: 'No file' });
      const url = await service.uploadImage(req.file.buffer);
      res.json({ success: true, data: { url } });
    } catch (e) {
      next(e);
    }
  }

  async recommendations(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const items = await service.getRecommendations(req.query.productId as string);
      res.json({ success: true, data: items });
    } catch (e) {
      next(e);
    }
  }

  async goldPrice(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const price = await service.getLatestGoldPrice();
      res.json({ success: true, data: price });
    } catch (e) {
      next(e);
    }
  }

  async validateCoupon(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { code, orderTotal } = z
        .object({ code: z.string(), orderTotal: z.number() })
        .parse(req.body);
      const result = await service.validateCoupon(code, orderTotal);
      res.json({ success: true, data: result });
    } catch (e) {
      next(e);
    }
  }

  async categories(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
      res.json({ success: true, data: categories });
    } catch (e) {
      next(e);
    }
  }

  async createCategory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = z
        .object({ name: z.string(), slug: z.string(), description: z.string().optional(), image: z.string().optional() })
        .parse(req.body);
      const category = await prisma.category.create({ data });
      res.status(201).json({ success: true, data: category });
    } catch (e) {
      next(e);
    }
  }

  async updateInventory(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { quantity } = z.object({ quantity: z.number().int() }).parse(req.body);
      const inv = await service.updateInventory(req.params.id, quantity);
      res.json({ success: true, data: inv });
    } catch (e) {
      next(e);
    }
  }

  async coupons(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (req.method === 'GET') {
        const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
        return res.json({ success: true, data: coupons });
      }
      const data = z
        .object({
          code: z.string(),
          discountType: z.enum(['PERCENTAGE', 'FIXED']),
          discountValue: z.number(),
          minOrderValue: z.number().optional(),
          maxUses: z.number().optional(),
          validFrom: z.string().datetime(),
          validUntil: z.string().datetime(),
        })
        .parse(req.body);
      const coupon = await prisma.coupon.create({
        data: {
          ...data,
          code: data.code.toUpperCase(),
          validFrom: new Date(data.validFrom),
          validUntil: new Date(data.validUntil),
        },
      });
      res.status(201).json({ success: true, data: coupon });
    } catch (e) {
      next(e);
    }
  }
}
