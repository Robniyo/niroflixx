import { Router } from 'express';
import { authController } from '../controllers/auth';
import { authenticate } from '../middlewares/auth';
import { verifyHuman } from '../middlewares/verifyHuman';

const router = Router();

router.post('/register', verifyHuman, authController.register);
router.post('/login', verifyHuman, authController.login);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.me);
router.put('/me', authenticate, authController.updateMe);
router.post('/forgot-password', verifyHuman, authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.post('/google', authController.googleLogin);

// UPDATED GOOGLE LOGIN ROUTE
router.get('/google', (req, res) => {
  // GARUKA kuri BACKEND (Render) kugira ngo ibone code
  const backendUrl = process.env.BACKEND_URL || 'https://niroflixx.onrender.com';
  const redirectUri = `${backendUrl}/api/v1/auth/google/callback`;
  
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent('email profile')}`;
  
  res.redirect(url);
});

router.get('/google/callback', authController.googleCallback);
export default router;