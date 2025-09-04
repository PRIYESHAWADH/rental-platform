import { Request, Response, NextFunction } from 'express';

// Middleware to handle 404 Not Found errors
export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  res.status(404).json({
    success: false,
    status: 404,
    message: `Not Found - ${req.originalUrl}`,
  });
};