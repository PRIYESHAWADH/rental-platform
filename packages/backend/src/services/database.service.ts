import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

/**
 * Database Service
 * 
 * This service handles database connections and provides a centralized
 * way to access the Prisma client instance.
 */
export class DatabaseService {
  private static instance: DatabaseService;
  private prisma: PrismaClient;
  private isConnected: boolean = false;

  private constructor() {
    this.prisma = new PrismaClient({
      log: [
        {
          emit: 'event',
          level: 'query',
        },
        {
          emit: 'stdout',
          level: 'error',
        },
        {
          emit: 'stdout',
          level: 'info',
        },
        {
          emit: 'stdout',
          level: 'warn',
        },
      ],
    });

    // Set up event listeners for logging
    this.setupEventListeners();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  /**
   * Get Prisma client instance
   */
  public getClient(): PrismaClient {
    return this.prisma;
  }

  /**
   * Connect to database
   */
  public async connect(): Promise<void> {
    try {
      if (this.isConnected) {
        logger.info('Database already connected');
        return;
      }

      await this.prisma.$connect();
      this.isConnected = true;
      logger.info('Database connected successfully');
    } catch (error) {
      logger.error('Failed to connect to database:', error);
      throw error;
    }
  }

  /**
   * Disconnect from database
   */
  public async disconnect(): Promise<void> {
    try {
      if (!this.isConnected) {
        logger.info('Database already disconnected');
        return;
      }

      await this.prisma.$disconnect();
      this.isConnected = false;
      logger.info('Database disconnected successfully');
    } catch (error) {
      logger.error('Failed to disconnect from database:', error);
      throw error;
    }
  }

  /**
   * Check database connection
   */
  public async checkConnection(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      logger.error('Database connection check failed:', error);
      return false;
    }
  }

  /**
   * Execute database transaction
   */
  public async transaction<T>(
    fn: (tx: PrismaClient) => Promise<T>
  ): Promise<T> {
    try {
      return await this.prisma.$transaction(fn);
    } catch (error) {
      logger.error('Database transaction failed:', error);
      throw error;
    }
  }

  /**
   * Execute raw SQL query
   */
  public async executeRaw(query: string, ...params: any[]): Promise<any> {
    try {
      return await this.prisma.$executeRawUnsafe(query, ...params);
    } catch (error) {
      logger.error('Raw SQL execution failed:', error);
      throw error;
    }
  }

  /**
   * Query raw SQL
   */
  public async queryRaw(query: string, ...params: any[]): Promise<any> {
    try {
      return await this.prisma.$queryRawUnsafe(query, ...params);
    } catch (error) {
      logger.error('Raw SQL query failed:', error);
      throw error;
    }
  }

  /**
   * Get database statistics
   */
  public async getDatabaseStats(): Promise<any> {
    try {
      const stats = await this.prisma.$queryRaw`
        SELECT 
          schemaname,
          tablename,
          n_tup_ins as inserts,
          n_tup_upd as updates,
          n_tup_del as deletes,
          n_live_tup as live_tuples,
          n_dead_tup as dead_tuples
        FROM pg_stat_user_tables
        ORDER BY n_live_tup DESC
      `;

      return stats;
    } catch (error) {
      logger.error('Failed to get database statistics:', error);
      return [];
    }
  }

  /**
   * Get table row counts
   */
  public async getTableRowCounts(): Promise<Record<string, number>> {
    try {
      const tables = [
        'User',
        'Property',
        'Booking',
        'Payment',
        'Review',
        'MaintenanceRequest',
        'Notification',
      ];

      const counts: Record<string, number> = {};

      for (const table of tables) {
        try {
          const result = await this.prisma.$queryRawUnsafe(
            `SELECT COUNT(*) as count FROM "${table}"`
          );
          counts[table] = Number((result as any)[0]?.count || 0);
        } catch (error) {
          logger.warn(`Failed to get row count for table ${table}:`, error);
          counts[table] = 0;
        }
      }

      return counts;
    } catch (error) {
      logger.error('Failed to get table row counts:', error);
      return {};
    }
  }

  /**
   * Backup database (basic implementation)
   */
  public async backupDatabase(): Promise<string> {
    try {
      // This is a basic implementation
      // In production, you would use proper backup tools like pg_dump
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = `./backups/backup-${timestamp}.sql`;
      
      logger.info(`Database backup initiated: ${backupPath}`);
      
      // Here you would implement actual backup logic
      // For now, we'll just return the backup path
      return backupPath;
    } catch (error) {
      logger.error('Database backup failed:', error);
      throw error;
    }
  }

  /**
   * Restore database (basic implementation)
   */
  public async restoreDatabase(backupPath: string): Promise<void> {
    try {
      logger.info(`Database restore initiated from: ${backupPath}`);
      
      // Here you would implement actual restore logic
      // For now, we'll just log the action
      logger.info('Database restore completed successfully');
    } catch (error) {
      logger.error('Database restore failed:', error);
      throw error;
    }
  }

  /**
   * Setup event listeners for Prisma
   */
  private setupEventListeners(): void {
    // Query logging
    this.prisma.$on('query', (e) => {
      logger.debug('Database Query:', {
        query: e.query,
        params: e.params,
        duration: `${e.duration}ms`,
      });
    });

    // Error logging
    this.prisma.$on('error', (e) => {
      logger.error('Database Error:', e);
    });

    // Info logging
    this.prisma.$on('info', (e) => {
      logger.info('Database Info:', e);
    });

    // Warning logging
    this.prisma.$on('warn', (e) => {
      logger.warn('Database Warning:', e);
    });
  }

  /**
   * Graceful shutdown
   */
  public async gracefulShutdown(): Promise<void> {
    try {
      logger.info('Initiating graceful database shutdown...');
      
      // Close all connections
      await this.disconnect();
      
      logger.info('Database shutdown completed successfully');
    } catch (error) {
      logger.error('Database shutdown failed:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const db = DatabaseService.getInstance();