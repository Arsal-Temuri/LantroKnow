import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';

/**
 * Temporary dev middleware that sets req.user to the first seeded user.
 * This is replaced with real JWT auth in Phase 5.
 * DELETE THIS FILE once Phase 5 auth is implemented.
 */
export const devUser = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const user = await User.findOne();
    if (!user) {
      throw new Error('No users found in database. Run seed script first.');
    }
    req.user = {
      id: user._id.toString(),
      name: user.name,
      role: user.role,
    };
    next();
  } catch (error) {
    console.error('Dev user middleware error:', error);
    next(error);
  }
};
