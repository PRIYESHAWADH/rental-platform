import { PrismaClient, Payment, PaymentStatus, PaymentType, PaymentMethod, PaymentGateway, Prisma } from '@prisma/client';
import { db } from './database.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { notificationService } from './notification.service';

/**
 * Payment Service
 * 
 * This service handles payment-related operations including payment creation,
 * processing, status updates, and refunds.
 */
export class PaymentService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = db.getClient();
  }

  /**
   * Create a new payment
   * @param paymentData Payment data
   * @param userId User ID
   */
  public async createPayment(paymentData: any, userId: string): Promise<Payment> {
    try {
      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      // Check if booking exists
      const booking = await this.prisma.booking.findUnique({
        where: { id: paymentData.bookingId },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              ownerId: true,
            },
          },
          tenant: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      if (!booking) {
        throw new ApiError('Booking not found', 404);
      }

      // Check if user is authorized to make payment for this booking
      if (booking.tenantId !== userId) {
        throw new ApiError('You are not authorized to make payment for this booking', 403);
      }

      // Check if payment already exists for this booking
      const existingPayment = await this.prisma.payment.findFirst({
        where: {
          bookingId: paymentData.bookingId,
          status: { in: ['PENDING', 'PROCESSING', 'COMPLETED'] },
        },
      });

      if (existingPayment) {
        throw new ApiError('Payment already exists for this booking', 400);
      }

      // Create payment
      const payment = await this.prisma.payment.create({
        data: {
          bookingId: paymentData.bookingId,
          userId: userId,
          amount: paymentData.amount,
          currency: paymentData.currency || 'INR',
          paymentType: paymentData.paymentType || 'RENT',
          paymentMethod: paymentData.paymentMethod || 'ONLINE',
          paymentGateway: paymentData.paymentGateway || 'RAZORPAY',
          status: 'PENDING',
          notes: paymentData.description,
          dueDate: paymentData.dueDate,
        },
        include: {
          booking: {
            select: {
              id: true,
              property: {
                select: {
                  id: true,
                  title: true,
                  owner: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      email: true,
                    },
                  },
                },
              },
              tenant: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      // Send notification to landlord
      if (booking.property.ownerId) {
        await notificationService.createNotification({
          userId: booking.property.ownerId,
          type: 'payment_received',
          title: 'New Payment Received',
          message: `Payment of ${paymentData.amount} ${paymentData.currency || 'INR'} received for property ${booking.property.title}`,
        });
      }

      logger.info('Payment created successfully', { paymentId: payment.id, userId });

      return payment;
    } catch (error) {
      logger.error('Error creating payment:', error);
      throw error;
    }
  }

  /**
   * Process payment
   * @param paymentId Payment ID
   * @param gatewayResponse Gateway response data
   */
  public async processPayment(paymentId: string, gatewayResponse: any): Promise<Payment> {
    try {
      // Check if payment exists
      const payment = await this.prisma.payment.findUnique({
        where: { id: paymentId },
        include: {
          booking: {
            select: {
              property: {
                select: {
                  title: true,
                  ownerId: true,
                },
              },
              tenant: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      if (!payment) {
        throw new ApiError('Payment not found', 404);
      }

      // Update payment status based on gateway response
      let status: PaymentStatus = 'PENDING';
      let paidDate: Date | undefined;

      if (gatewayResponse.status === 'success' || gatewayResponse.status === 'completed') {
        status = 'COMPLETED';
        paidDate = new Date();
      } else if (gatewayResponse.status === 'failed') {
        status = 'FAILED';
      } else if (gatewayResponse.status === 'pending') {
        status = 'PENDING';
      }

      // Update payment
      const updatedPayment = await this.prisma.payment.update({
        where: { id: paymentId },
        data: {
          status,
          paidDate,
          transactionId: gatewayResponse.transactionId,
          gatewayPaymentId: gatewayResponse.gatewayPaymentId,
          gatewayOrderId: gatewayResponse.gatewayOrderId,
          receiptUrl: gatewayResponse.receiptUrl,
        },
        include: {
          booking: {
            select: {
              property: {
                select: {
                  title: true,
                  ownerId: true,
                },
              },
              tenant: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      // Send notifications
      if (status === 'COMPLETED') {
        // Notify tenant
        await notificationService.createNotification({
          userId: payment.booking!.tenant.id,
          type: 'payment_confirmation',
          title: 'Payment Successful',
          message: `Your payment of ${payment.amount} ${payment.currency} for property ${payment.booking!.property.title} has been processed successfully.`,
        });

        // Notify landlord
        if (payment.booking!.property.ownerId) {
          await notificationService.createNotification({
            userId: payment.booking!.property.ownerId,
            type: 'payment_confirmation',
            title: 'Payment Received',
            message: `Payment of ${payment.amount} ${payment.currency} has been received for property ${payment.booking!.property.title}.`,
          });
        }
      } else if (status === 'FAILED') {
        // Notify tenant about payment failure
        await notificationService.createNotification({
          userId: payment.booking!.tenant.id,
          type: 'payment_failed',
          title: 'Payment Failed',
          message: `Your payment of ${payment.amount} ${payment.currency} for property ${payment.booking!.property.title} has failed. Please try again.`,
        });
      }

      logger.info('Payment processed successfully', { paymentId, status, userId: payment.userId });

      return updatedPayment;
    } catch (error) {
      logger.error('Error processing payment:', error);
      throw error;
    }
  }

  /**
   * Get payment by ID
   * @param paymentId Payment ID
   * @param userId User ID
   */
  public async getPaymentById(paymentId: string, userId: string): Promise<Payment | null> {
    try {
      const payment = await this.prisma.payment.findUnique({
        where: { id: paymentId },
        include: {
          booking: {
            select: {
              property: {
                select: {
                  id: true,
                  title: true,
                  images: {
                    where: { isPrimary: true },
                    take: 1,
                  },
                },
              },
            },
          },
        },
      });

      if (!payment) {
        return null;
      }

      // Check if user is authorized to view this payment
      if (payment.userId !== userId) {
        // Check if user is the property owner
        const isPropertyOwner = await this.prisma.booking.findFirst({
          where: {
            id: payment.bookingId!,
            property: {
              ownerId: userId,
            },
          },
        });

        if (!isPropertyOwner) {
          throw new ApiError('You are not authorized to view this payment', 403);
        }
      }

      return payment;
    } catch (error) {
      logger.error('Error getting payment by ID:', error);
      throw error;
    }
  }

  /**
   * Get user payments
   * @param userId User ID
   * @param page Page number
   * @param limit Items per page
   * @param filters Filters to apply
   */
  public async getUserPayments(
    userId: string,
    page: number = 1,
    limit: number = 10,
    filters: any = {}
  ): Promise<{
    payments: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause from filters
      const where: Prisma.PaymentWhereInput = {
        OR: [
          {
            userId: userId,
          },
          {
            booking: {
              property: {
                ownerId: userId,
              },
            },
          },
        ],
      };

      if (filters.status) {
        where.status = filters.status as PaymentStatus;
      }

      if (filters.paymentType) {
        where.paymentType = filters.paymentType as PaymentType;
      }

      if (filters.paymentMethod) {
        where.paymentMethod = filters.paymentMethod as PaymentMethod;
      }

      if (filters.paymentGateway) {
        where.paymentGateway = filters.paymentGateway as PaymentGateway;
      }

      if (filters.bookingId) {
        where.bookingId = filters.bookingId;
      }

      const [payments, total] = await Promise.all([
        this.prisma.payment.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            booking: {
              select: {
                id: true,
                property: {
                  select: {
                    id: true,
                    title: true,
                    images: {
                      where: { isPrimary: true },
                      take: 1,
                    },
                  },
                },
              },
            },
          },
        }),
        this.prisma.payment.count({ where }),
      ]);

      return {
        payments,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting user payments:', error);
      throw error;
    }
  }

  /**
   * Get booking payments
   * @param bookingId Booking ID
   * @param userId User ID (for authorization)
   */
  public async getBookingPayments(bookingId: string, userId: string): Promise<Payment[]> {
    try {
      // Check if user is authorized to view this booking's payments
      const booking = await this.prisma.booking.findUnique({
        where: { id: bookingId },
        select: {
          tenantId: true,
          property: {
            select: {
              ownerId: true,
            },
          },
        },
      });

      if (!booking) {
        throw new ApiError('Booking not found', 404);
      }

      if (booking.tenantId !== userId && booking.property.ownerId !== userId) {
        throw new ApiError('You are not authorized to view payments for this booking', 403);
      }

      const payments = await this.prisma.payment.findMany({
        where: { bookingId },
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return payments;
    } catch (error) {
      logger.error('Error getting booking payments:', error);
      throw error;
    }
  }

  /**
   * Refund payment
   * @param paymentId Payment ID
   * @param amount Refund amount
   * @param reason Refund reason
   * @param userId User ID
   */
  public async refundPayment(
    paymentId: string,
    amount: number,
    reason: string,
    userId: string
  ): Promise<Payment> {
    try {
      // Check if payment exists
      const payment = await this.prisma.payment.findUnique({
        where: { id: paymentId },
        include: {
          booking: {
            select: {
              property: {
                select: {
                  ownerId: true,
                  title: true,
                },
              },
              tenant: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      if (!payment) {
        throw new ApiError('Payment not found', 404);
      }

      // Check if user is authorized to refund this payment
      if (payment.booking!.property.ownerId !== userId) {
        throw new ApiError('You are not authorized to refund this payment', 403);
      }

      // Check if payment can be refunded
      if (payment.status !== 'COMPLETED') {
        throw new ApiError('Payment cannot be refunded', 400);
      }

      if (amount > payment.amount) {
        throw new ApiError('Refund amount cannot exceed payment amount', 400);
      }

      // Update payment with refund information
      const updatedPayment = await this.prisma.payment.update({
        where: { id: paymentId },
        data: {
          refundedAmount: amount,
          refundReason: reason,
          refundedDate: new Date(),
          status: amount === payment.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED',
        },
        include: {
          booking: {
            select: {
              property: {
                select: {
                  title: true,
                },
              },
              tenant: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      // Send notification to tenant
      await notificationService.createNotification({
        userId: payment.booking!.tenant.id,
        type: 'refund_processed',
        title: 'Payment Refunded',
        message: `Your payment of ${amount} ${payment.currency} for property ${payment.booking!.property.title} has been refunded. Reason: ${reason}`,
      });

      logger.info('Payment refunded successfully', { paymentId, refundAmount: amount, reason, userId });

      return updatedPayment;
    } catch (error) {
      logger.error('Error refunding payment:', error);
      throw error;
    }
  }

  /**
   * Get all payments (admin only)
   * @param page Page number
   * @param limit Items per page
   * @param filters Filters to apply
   */
  public async getAllPayments(
    page: number = 1,
    limit: number = 10,
    filters: any = {}
  ): Promise<{
    payments: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause from filters
      const where: Prisma.PaymentWhereInput = {};

      if (filters.status) {
        where.status = filters.status as PaymentStatus;
      }

      if (filters.paymentType) {
        where.paymentType = filters.paymentType as PaymentType;
      }

      if (filters.paymentMethod) {
        where.paymentMethod = filters.paymentMethod as PaymentMethod;
      }

      if (filters.paymentGateway) {
        where.paymentGateway = filters.paymentGateway as PaymentGateway;
      }

      if (filters.bookingId) {
        where.bookingId = filters.bookingId;
      }

      if (filters.minAmount) {
        where.amount = { gte: parseFloat(filters.minAmount) };
      }

      if (filters.maxAmount) {
        where.amount = { ...where.amount, lte: parseFloat(filters.maxAmount) };
      }

      const [payments, total] = await Promise.all([
        this.prisma.payment.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            booking: {
              select: {
                id: true,
                property: {
                  select: {
                    id: true,
                    title: true,
                    owner: {
                      select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                      },
                    },
                  },
                },
                tenant: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                  },
                },
              },
            },
          },
        }),
        this.prisma.payment.count({ where }),
      ]);

      return {
        payments,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting all payments:', error);
      throw error;
    }
  }

  /**
   * Get payment statistics
   * @param userId User ID (optional, for user-specific stats)
   */
  public async getPaymentStatistics(userId?: string): Promise<any> {
    try {
      const where: Prisma.PaymentWhereInput = {};

      if (userId) {
        where.OR = [
          {
            userId: userId,
          },
          {
            booking: {
              property: {
                ownerId: userId,
              },
            },
          },
        ];
      }

      const [totalPayments, completedPayments, failedPayments, totalAmount, refundedAmount] = await Promise.all([
        this.prisma.payment.count({ where }),
        this.prisma.payment.count({
          where: { ...where, status: 'COMPLETED' },
        }),
        this.prisma.payment.count({
          where: { ...where, status: 'FAILED' },
        }),
        this.prisma.payment.aggregate({
          where: { ...where, status: 'COMPLETED' },
          _sum: { amount: true },
        }),
        this.prisma.payment.aggregate({
          where: { ...where, status: { in: ['REFUNDED', 'PARTIALLY_REFUNDED'] } },
          _sum: { refundedAmount: true },
        }),
      ]);

      return {
        totalPayments,
        completedPayments,
        failedPayments,
        successRate: totalPayments > 0 ? (completedPayments / totalPayments) * 100 : 0,
        totalAmount: totalAmount._sum.amount || 0,
        refundedAmount: refundedAmount._sum.refundedAmount || 0,
        netAmount: (totalAmount._sum.amount || 0) - (refundedAmount._sum.refundedAmount || 0),
      };
    } catch (error) {
      logger.error('Error getting payment statistics:', error);
      throw error;
    }
  }

  /**
   * Check if user is an admin
   * @param userId User ID
   */
  private async checkIfUserIsAdmin(userId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    return user?.role === 'ADMIN';
  }

  /**
   * Create payment intent
   */
  public async createPaymentIntent(data: {
    amount: number;
    currency: string;
    paymentMethod: string;
    description: string;
    userId: string;
  }): Promise<any> {
    try {
      // Mock implementation - in real app, this would create a payment intent with payment gateway
      const intent = {
        id: `pi_${Date.now()}`,
        amount: data.amount,
        currency: data.currency,
        status: 'requires_payment_method',
        client_secret: `pi_${Date.now()}_secret_${Math.random().toString(36).substr(2, 9)}`,
        created: Date.now(),
      };

      logger.info('Payment intent created', { intentId: intent.id, userId: data.userId });
      return intent;
    } catch (error) {
      logger.error('Error creating payment intent:', error);
      throw error;
    }
  }

  /**
   * Confirm payment
   */
  public async confirmPayment(paymentIntentId: string, paymentMethodId: string, userId: string): Promise<Payment> {
    try {
      // Mock implementation - in real app, this would confirm payment with gateway
      const payment = await this.prisma.payment.create({
        data: {
          bookingId: 'mock-booking-id', // This would come from the payment intent
          userId: userId,
          amount: 1000, // This would come from the payment intent
          currency: 'INR',
          paymentType: 'RENT',
          paymentMethod: 'ONLINE',
          paymentGateway: 'RAZORPAY',
          status: 'COMPLETED',
          notes: 'Payment confirmed',
          paidDate: new Date(),
        },
      });

      logger.info('Payment confirmed', { paymentId: payment.id, userId });
      return payment;
    } catch (error) {
      logger.error('Error confirming payment:', error);
      throw error;
    }
  }

  /**
   * Get payment methods for user
   */
  public async getPaymentMethods(userId: string): Promise<any[]> {
    try {
      // Mock implementation - in real app, this would fetch from payment gateway
      return [
        {
          id: 'pm_1',
          type: 'card',
          last4: '4242',
          brand: 'visa',
          expMonth: 12,
          expYear: 2025,
          isDefault: true,
        },
      ];
    } catch (error) {
      logger.error('Error getting payment methods:', error);
      throw error;
    }
  }

  /**
   * Add payment method
   */
  public async addPaymentMethod(userId: string, data: { type: string; token: string; isDefault: boolean }): Promise<any> {
    try {
      // Mock implementation - in real app, this would add to payment gateway
      const method = {
        id: `pm_${Date.now()}`,
        type: data.type,
        token: data.token,
        isDefault: data.isDefault,
        userId,
      };

      logger.info('Payment method added', { methodId: method.id, userId });
      return method;
    } catch (error) {
      logger.error('Error adding payment method:', error);
      throw error;
    }
  }

  /**
   * Remove payment method
   */
  public async removePaymentMethod(methodId: string, userId: string): Promise<void> {
    try {
      // Mock implementation - in real app, this would remove from payment gateway
      logger.info('Payment method removed', { methodId, userId });
    } catch (error) {
      logger.error('Error removing payment method:', error);
      throw error;
    }
  }

  /**
   * Set default payment method
   */
  public async setDefaultPaymentMethod(methodId: string, userId: string): Promise<void> {
    try {
      // Mock implementation - in real app, this would update in payment gateway
      logger.info('Default payment method set', { methodId, userId });
    } catch (error) {
      logger.error('Error setting default payment method:', error);
      throw error;
    }
  }

  /**
   * Handle webhook from payment gateway
   */
  public async handleWebhook(gateway: string, payload: any, signature: string): Promise<any> {
    try {
      // Mock implementation - in real app, this would verify webhook signature
      logger.info('Webhook processed', { gateway, payload });
      return { success: true, processed: true };
    } catch (error) {
      logger.error('Error processing webhook:', error);
      throw error;
    }
  }

  /**
   * Generate invoice
   */
  public async generateInvoice(paymentId: string, userId: string): Promise<any> {
    try {
      // Mock implementation - in real app, this would generate PDF invoice
      const invoice = {
        id: `inv_${paymentId}`,
        paymentId,
        amount: 1000,
        currency: 'INR',
        status: 'paid',
        createdAt: new Date(),
      };

      logger.info('Invoice generated', { invoiceId: invoice.id, paymentId, userId });
      return invoice;
    } catch (error) {
      logger.error('Error generating invoice:', error);
      throw error;
    }
  }

  /**
   * Generate receipt
   */
  public async generateReceipt(paymentId: string, userId: string): Promise<Buffer> {
    try {
      // Mock implementation - in real app, this would generate PDF receipt
      const receipt = Buffer.from(`Receipt for payment ${paymentId}`, 'utf8');
      logger.info('Receipt generated', { paymentId, userId });
      return receipt;
    } catch (error) {
      logger.error('Error generating receipt:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const paymentService = new PaymentService();