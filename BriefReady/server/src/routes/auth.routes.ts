import bcrypt from 'bcryptjs';
import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { requireAuth, signAuthToken } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { User } from '../models/User.model';
import { AppError } from '../utils/AppError';

const router = Router();

const RegisterSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email(),
  password: z.string().min(6).max(128),
  role: z.string().trim().max(100).optional().default('Freelancer'),
});

const LoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

router.post(
  '/register',
  validateRequest({ body: RegisterSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, email, password, role } = req.body as z.infer<typeof RegisterSchema>;
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        throw new AppError(
          'An account with this email already exists. Please sign in.',
          409,
          'EMAIL_EXISTS'
        );
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({
        name,
        email: email.toLowerCase(),
        passwordHash,
        role,
      });

      const token = signAuthToken({
        userId: String(user._id),
        email: user.email,
      });

      res.status(201).json({
        success: true,
        data: {
          token,
          user: {
            name: user.name,
            email: user.email,
            role: user.role,
            company: user.company,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  '/login',
  validateRequest({ body: LoginSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body as z.infer<typeof LoginSchema>;
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        throw new AppError(
          'No account found for this email. Please create an account first.',
          401,
          'INVALID_CREDENTIALS'
        );
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        throw new AppError(
          'Incorrect password. Please try again.',
          401,
          'INVALID_CREDENTIALS'
        );
      }

      const token = signAuthToken({
        userId: String(user._id),
        email: user.email,
      });

      res.status(200).json({
        success: true,
        data: {
          token,
          user: {
            name: user.name,
            email: user.email,
            role: user.role,
            company: user.company,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  '/me',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await User.findById(req.user?.userId).select('-passwordHash');
      if (!user) {
        throw new AppError('User not found', 404, 'USER_NOT_FOUND');
      }
      res.status(200).json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  }
);

export default router;

