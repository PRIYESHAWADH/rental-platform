import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from '../config/config';
import { logger } from '../utils/logger';

/**
 * Supabase Service
 * 
 * This service handles Supabase connections and provides a centralized
 * way to access the Supabase client instance.
 */
export class SupabaseService {
  private static instance: SupabaseService;
  private supabaseClient: SupabaseClient;
  private supabaseAdminClient: SupabaseClient;
  private isConnected: boolean = false;

  private constructor() {
    // Initialize the Supabase client with anon key (for client-side operations)
    this.supabaseClient = createClient(
      SUPABASE_CONFIG.SUPABASE_URL,
      SUPABASE_CONFIG.SUPABASE_KEY,
      {
        auth: {
          persistSession: false,
        },
      }
    );

    // Initialize the Supabase admin client with service role key (for server-side operations)
    this.supabaseAdminClient = createClient(
      SUPABASE_CONFIG.SUPABASE_URL,
      SUPABASE_CONFIG.SUPABASE_SERVICE_KEY,
      {
        auth: {
          persistSession: false,
        },
      }
    );

    this.testConnection();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): SupabaseService {
    if (!SupabaseService.instance) {
      SupabaseService.instance = new SupabaseService();
    }
    return SupabaseService.instance;
  }

  /**
   * Get Supabase client (with anon key)
   */
  public getClient(): SupabaseClient {
    return this.supabaseClient;
  }

  /**
   * Get Supabase admin client (with service role key)
   */
  public getAdminClient(): SupabaseClient {
    return this.supabaseAdminClient;
  }

  /**
   * Test connection to Supabase
   */
  private async testConnection(): Promise<void> {
    try {
      const { data, error } = await this.supabaseClient.from('_prisma_migrations').select('*').limit(1);
      
      if (error) {
        logger.error(`Supabase connection error: ${error.message}`);
        this.isConnected = false;
        return;
      }
      
      this.isConnected = true;
      logger.info('Successfully connected to Supabase');
    } catch (error) {
      logger.error(`Failed to connect to Supabase: ${error instanceof Error ? error.message : String(error)}`);
      this.isConnected = false;
    }
  }

  /**
   * Check if connected to Supabase
   */
  public isConnectedToSupabase(): boolean {
    return this.isConnected;
  }

  /**
   * Reconnect to Supabase
   */
  public async reconnect(): Promise<void> {
    await this.testConnection();
  }
}

// Export a singleton instance
export const supabaseService = SupabaseService.getInstance();