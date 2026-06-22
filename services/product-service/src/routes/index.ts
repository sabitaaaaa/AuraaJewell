import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ProductController, upload } from '../controllers/product.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { ProductService } from '../services/product.service';

const router = Router();
const ctrl = new ProductController();
const productService = new ProductService();

// Internal: stock reservation (order-service)
router.post('/internal/reserve', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.headers['x-internal'] !== 'true') {
      return res.status(403).json({ success: false, message: 'Internal only' });
    }
    const { productId, quantity } = z
      .object({ productId: z.string(), quantity: z.number().int().positive() })
      .parse(req.body);
    const ok = await productService.reserveStock(productId, quantity);
    if (!ok) return res.status(400).json({ success: false, message: 'Insufficient stock' });
    res.json({ success: true });
  } catch (e) {
    next(e);
  }
});

router.get('/health', (_req, res) => res.json({ status: 'healthy', service: 'product-service' }));

router.get('/categories', ctrl.categories.bind(ctrl));
router.get('/products', ctrl.list.bind(ctrl));
router.get('/products/recommendations', ctrl.recommendations.bind(ctrl));
router.get('/products/slug/:slug', ctrl.get.bind(ctrl));
router.get('/products/:id', ctrl.get.bind(ctrl));
router.get('/gold-price', ctrl.goldPrice.bind(ctrl));
router.post('/coupons/validate', ctrl.validateCoupon.bind(ctrl));

router.post('/products', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), ctrl.create.bind(ctrl));
router.patch('/products/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), ctrl.update.bind(ctrl));
router.delete('/products/:id', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), ctrl.remove.bind(ctrl));
router.post('/products/upload', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), upload.single('image'), ctrl.uploadImage.bind(ctrl));
router.patch('/products/:id/inventory', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), ctrl.updateInventory.bind(ctrl));
router.post('/categories', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), ctrl.createCategory.bind(ctrl));
router.get('/coupons', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), ctrl.coupons.bind(ctrl));
router.post('/coupons', authenticate, authorize('ADMIN', 'SUPER_ADMIN'), ctrl.coupons.bind(ctrl));

export default router;
