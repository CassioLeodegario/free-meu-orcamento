import { createClient } from '@/utils/supabase/server';

export interface UserState {
  id: number;
  created_at: string;
  active: boolean;
  expiration: string | null;
  user_id: string;
  stripe_customer_id?: string;
}

export class UserStateService {
  private supabase: any;

  constructor() {
    this.supabase = null;
  }

  private async getSupabase() {
    if (!this.supabase) {
      this.supabase = await createClient();
    }
    return this.supabase;
  }

  /**
   * Check if a user is currently active
   */
  async isUserActive(userId: string): Promise<boolean> {
    try {
      const supabase = await this.getSupabase();
      
      const { data, error } = await supabase
        .from('user_state')
        .select('active, expiration')
        .eq('user_id', userId)
        .single();

      if (error || !data) {
        return false;
      }

      // Check if user is marked as active
      if (!data.active) {
        return false;
      }

      // Check if subscription has expired
      if (data.expiration) {
        const expirationDate = new Date(data.expiration);
        const now = new Date();
        
        if (expirationDate < now) {
          // Subscription expired, update state
          await this.updateUserState(userId, false, null);
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('Error checking user active status:', error);
      return false;
    }
  }

  /**
   * Get user state information
   */
  async getUserState(userId: string): Promise<UserState | null> {
    try {
      const supabase = await this.getSupabase();
      
      const { data, error } = await supabase
        .from('user_state')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error || !data) {
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error getting user state:', error);
      return null;
    }
  }

  /**
   * Update user state
   */
  async updateUserState(
    userId: string, 
    active: boolean, 
    expiration: string | null
  ): Promise<boolean> {
    try {
      const supabase = await this.getSupabase();
      
      const { error } = await supabase
        .from('user_state')
        .upsert({
          user_id: userId,
          active,
          expiration,
        }, {
          onConflict: 'user_id'
        });

      if (error) {
        console.error('Error updating user state:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error updating user state:', error);
      return false;
    }
  }

  /**
   * Create initial user state (for new users)
   */
  async createUserState(userId: string): Promise<boolean> {
    try {
      const supabase = await this.getSupabase();
      
      const { error } = await supabase
        .from('user_state')
        .insert({
          user_id: userId,
          active: false, // New users start as inactive
          expiration: null,
        });

      if (error) {
        console.error('Error creating user state:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error creating user state:', error);
      return false;
    }
  }

  /**
   * Get all active users
   */
  async getActiveUsers(): Promise<UserState[]> {
    try {
      const supabase = await this.getSupabase();
      
      const { data, error } = await supabase
        .from('user_state')
        .select('*')
        .eq('active', true);

      if (error) {
        console.error('Error getting active users:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error getting active users:', error);
      return [];
    }
  }

  /**
   * Get users with expired subscriptions
   */
  async getExpiredUsers(): Promise<UserState[]> {
    try {
      const supabase = await this.getSupabase();
      const now = new Date().toISOString();
      
      const { data, error } = await supabase
        .from('user_state')
        .select('*')
        .eq('active', true)
        .lt('expiration', now);

      if (error) {
        console.error('Error getting expired users:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Error getting expired users:', error);
      return [];
    }
  }
}

// Export a singleton instance
export const userStateService = new UserStateService();
