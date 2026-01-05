import Stripe from 'stripe';
import { createClient } from '@/utils/supabase/server';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-08-27.basil',
});

export interface StripeCustomerData {
  id: string;
  email: string;
  name?: string;
  metadata?: Record<string, string>;
}

export class StripeUtils {
  /**
   * Create a new Stripe customer
   */
  static async createCustomer(email: string, name?: string, metadata?: Record<string, string>): Promise<StripeCustomerData> {
    try {
      const customer = await stripe.customers.create({
        email,
        name,
        metadata,
      });

      return {
        id: customer.id,
        email: customer.email!,
        name: customer.name || undefined,
        metadata: customer.metadata,
      };
    } catch (error) {
      console.error('Error creating Stripe customer:', error);
      throw new Error('Failed to create Stripe customer');
    }
  }

  /**
   * Get customer by ID
   */
  static async getCustomer(customerId: string): Promise<StripeCustomerData | null> {
    try {
      const customer = await stripe.customers.retrieve(customerId);
      
      if (customer.deleted) {
        return null;
      }

      return {
        id: customer.id,
        email: customer.email!,
        name: customer.name || undefined,
        metadata: customer.metadata,
      };
    } catch (error) {
      console.error('Error retrieving Stripe customer:', error);
      return null;
    }
  }

  /**
   * Update customer metadata
   */
  static async updateCustomerMetadata(customerId: string, metadata: Record<string, string>): Promise<boolean> {
    try {
      await stripe.customers.update(customerId, { metadata });
      return true;
    } catch (error) {
      console.error('Error updating customer metadata:', error);
      return false;
    }
  }

  /**
   * Link Stripe customer to user in database
   */
  static async linkCustomerToUser(customerId: string, userId: string): Promise<boolean> {
    try {
      const supabase = await createClient();
      
      // Update user with Stripe customer ID
      const { error } = await supabase
        .from('users')
        .update({ stripe_customer_id: customerId })
        .eq('id', userId);

      if (error) {
        console.error('Error linking customer to user:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error linking customer to user:', error);
      return false;
    }
  }

  /**
   * Get customer subscriptions
   */
  static async getCustomerSubscriptions(customerId: string): Promise<Stripe.Subscription[]> {
    try {
      const subscriptions = await stripe.subscriptions.list({
        customer: customerId,
        status: 'all',
        limit: 100,
      });

      return subscriptions.data;
    } catch (error) {
      console.error('Error getting customer subscriptions:', error);
      return [];
    }
  }

  /**
   * Get active subscription for customer
   */
  static async getActiveSubscription(customerId: string): Promise<Stripe.Subscription | null> {
    try {
      const subscriptions = await this.getCustomerSubscriptions(customerId);
      
      const activeSubscription = subscriptions.find(sub => 
        ['active', 'trialing'].includes(sub.status)
      );

      return activeSubscription || null;
    } catch (error) {
      console.error('Error getting active subscription:', error);
      return null;
    }
  }

  /**
   * Cancel customer subscription
   */
  static async cancelSubscription(subscriptionId: string): Promise<boolean> {
    try {
      await stripe.subscriptions.cancel(subscriptionId);
      return true;
    } catch (error) {
      console.error('Error canceling subscription:', error);
      return false;
    }
  }

  /**
   * Create a checkout session for subscription
   */
  static async createCheckoutSession(
    customerId: string,
    priceId: string,
    successUrl: string,
    cancelUrl: string,
    metadata?: Record<string, string>
  ): Promise<string | null> {
    try {
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ['card'],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata,
      });

      return session.url;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      return null;
    }
  }

  /**
   * Create a portal session for customer to manage subscription
   */
  static async createPortalSession(customerId: string, returnUrl: string): Promise<string | null> {
    try {
      const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: returnUrl,
      });

      return session.url;
    } catch (error) {
      console.error('Error creating portal session:', error);
      return null;
    }
  }
}
