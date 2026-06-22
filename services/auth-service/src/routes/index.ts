import { Router } from 'express';
import { Role } from '@prisma/client';
import { AuthController } from '../controllers/auth.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();
const ctrl = new AuthController();

router.post('/register', ctrl.register.bind(ctrl));
router.post('/login', ctrl.login.bind(ctrl));
router.post('/refresh', ctrl.refresh.bind(ctrl));
router.post('/logout', ctrl.logout.bind(ctrl));
router.get('/verify-email', ctrl.verifyEmail.bind(ctrl));
router.post('/forgot-password', ctrl.forgotPassword.bind(ctrl));
router.post('/reset-password', ctrl.resetPassword.bind(ctrl));
router.get('/validate', ctrl.validateToken.bind(ctrl));

router.get('/me', authenticate, ctrl.me.bind(ctrl));
router.patch('/me', authenticate, ctrl.updateProfile.bind(ctrl));
router.get('/wishlist', authenticate, ctrl.wishlist.bind(ctrl));
router.put('/wishlist', authenticate, ctrl.wishlist.bind(ctrl));

router.get('/users', authenticate, authorize(Role.ADMIN, Role.SUPER_ADMIN), ctrl.listUsers.bind(ctrl));

export default router;
