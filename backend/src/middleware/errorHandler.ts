import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/validators';
import { ApiResponse } from '../types';

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Error:', err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.code,
    } as ApiResponse);
  }

  // Default to 500 Internal Server Error
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  } as ApiResponse);
};
