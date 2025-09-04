import { Request, Response, NextFunction } from 'express';
import { PaymentService } from '../services/payment.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { validateData, paymentSchemas } from '../utils/validation';
import { cacheService } from '../utils/cache';
import { cacheUtils } from '../utils/cache';

/**
 * Payment Controller
 * 
 * Handles all payment-related HTTP requests including:
 * - Create, read, update payments
 * - Payment processing and refunds
 * - Payment statistics and reports
 */
export class PaymentController {
  private paymentService: PaymentService;

  constructor() {
    this.paymentService = new PaymentService();
  }

  /**
   * Create a new payment
   */
  public createPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(paymentSchemas.create, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const paymentData = validation.data;
      const payment = await this.paymentService.createPayment(paymentData, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PAYMENT);

      logger.info('Payment created successfully', { paymentId: payment.id, userId });
      
      res.status(201).json({
        success: true,
        message: 'Payment created successfully',
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get payment by ID
   */
  public getPaymentById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const payment = await this.paymentService.getPaymentById(id, userId);

      if (!payment) {
        throw new ApiError('Payment not found', 404);
      }

      res.status(200).json({
        success: true,
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Process payment
   */
  public processPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(paymentSchemas.process, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const { paymentId, gatewayResponse } = validation.data;
      const payment = await this.paymentService.processPayment(paymentId, gatewayResponse);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PAYMENT);

      logger.info('Payment processed successfully', { paymentId, userId });
      
      res.status(200).json({
        success: true,
        message: 'Payment processed successfully',
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Refund payment
   */
  public refundPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(paymentSchemas.refund, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const { paymentId, amount, reason } = validation.data;
      const refund = await this.paymentService.refundPayment(paymentId, amount, reason, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PAYMENT);

      logger.info('Payment refunded successfully', { paymentId, refundId: refund.id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Payment refunded successfully',
        data: refund,
      });
    } catch (error) {
      next(error);
    }
  };

    /**
   * Get user payments
   */
  public getUserPayments = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, status, type } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const filters = {
        status: status as string,
        type: type as string,
      };

      const result = await this.paymentService.getUserPayments(userId, pageNum, limitNum, filters);

      res.status(200).json({
        success: true,
        data: result.payments,
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get booking payments
   */
  public getBookingPayments = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { bookingId } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const payments = await this.paymentService.getBookingPayments(bookingId, userId);

      res.status(200).json({
        success: true,
        data: payments,
      });
    } catch (error) {
      next(error);
    }
  };

    /**
   * Get all payments (admin only)
   */
  public getAllPayments = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, status, type, gateway, startDate, endDate } = req.query;

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const filters = {
        status: status as string,
        type: type as string,
        gateway: gateway as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      };

      const result = await this.paymentService.getAllPayments(pageNum, limitNum, filters);

      res.status(200).json({
        success: true,
        data: result.payments,
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      });
    } catch (error) {
      next(error);
    }
  };

    /**
   * Get payment statistics
   */
  public getPaymentStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const stats = await this.paymentService.getPaymentStatistics(userId);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Create payment intent
   */
  public createPaymentIntent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { amount, currency = 'USD', paymentMethod, description } = req.body;
      
      if (!amount || amount <= 0) {
        throw new ApiError('Valid amount is required', 400);
      }

      const intent = await this.paymentService.createPaymentIntent({
        amount,
        currency,
        paymentMethod,
        description,
        userId,
      });

      logger.info('Payment intent created', { intentId: intent.id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Payment intent created successfully',
        data: intent,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Confirm payment
   */
  public confirmPayment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { paymentIntentId, paymentMethodId } = req.body;
      
      if (!paymentIntentId || !paymentMethodId) {
        throw new ApiError('Payment intent ID and payment method ID are required', 400);
      }

      const payment = await this.paymentService.confirmPayment(paymentIntentId, paymentMethodId, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PAYMENT);

      logger.info('Payment confirmed successfully', { paymentId: payment.id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Payment confirmed successfully',
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get payment methods
   */
  public getPaymentMethods = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const paymentMethods = await this.paymentService.getPaymentMethods(userId);

      res.status(200).json({
        success: true,
        data: paymentMethods,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Add payment method
   */
  public addPaymentMethod = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { type, token, isDefault = false } = req.body;
      
      if (!type || !token) {
        throw new ApiError('Payment method type and token are required', 400);
      }

      const paymentMethod = await this.paymentService.addPaymentMethod(userId, {
        type,
        token,
        isDefault,
      });

      logger.info('Payment method added', { methodId: paymentMethod.id, userId });
      
      res.status(201).json({
        success: true,
        message: 'Payment method added successfully',
        data: paymentMethod,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Remove payment method
   */
  public removePaymentMethod = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      await this.paymentService.removePaymentMethod(id, userId);

      logger.info('Payment method removed', { methodId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Payment method removed successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Set default payment method
   */
  public setDefaultPaymentMethod = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      await this.paymentService.setDefaultPaymentMethod(id, userId);

      logger.info('Default payment method set', { methodId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Default payment method set successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get payment webhook
   */
  public handlePaymentWebhook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { gateway } = req.params;
      const signature = req.headers['stripe-signature'] || req.headers['razorpay-signature'];
      
      if (!signature) {
        throw new ApiError('Webhook signature missing', 400);
      }

      const result = await this.paymentService.handleWebhook(gateway, req.body, signature as string);

      logger.info('Webhook processed successfully', { gateway, result });
      
      res.status(200).json({
        success: true,
        message: 'Webhook processed successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get payment invoice
   */
  public getPaymentInvoice = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const invoice = await this.paymentService.generateInvoice(id, userId);

      res.status(200).json({
        success: true,
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Download payment receipt
   */
  public downloadPaymentReceipt = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const receipt = await this.paymentService.generateReceipt(id, userId);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="receipt-${id}.pdf"`);
      res.send(receipt);
    } catch (error) {
      next(error);
    }
  };
}

export default new PaymentController();