import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { EmailService } from '@/lib/email-service';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-08-27.basil',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: NextRequest) {
  try {
    console.log('=== WEBHOOK RECEIVED ===');
    
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      console.error('Missing stripe signature');
      return NextResponse.json(
        { error: 'Missing stripe signature' },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
      console.log('Webhook signature verified successfully');
      console.log('Event type:', event.type);
      console.log('Event ID:', event.id);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const adminSupabase = createAdminClient();

    console.log('Processing webhook event:', event.type);

    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        console.log('Handling subscription change...');
        await handleSubscriptionChange(event.data.object as Stripe.Subscription, supabase, adminSupabase);
        break;
      
      case 'customer.subscription.deleted':
        console.log('Handling subscription cancellation...');
        await handleSubscriptionCancellation(event.data.object as Stripe.Subscription, supabase, adminSupabase);
        break;
      
      case 'invoice.payment_succeeded':
        console.log('Handling payment success...');
        await handlePaymentSucceeded(event.data.object as Stripe.Invoice, supabase, adminSupabase);
        break;
      
      case 'invoice.payment_failed':
        console.log('Handling payment failure...');
        await handlePaymentFailed(event.data.object as Stripe.Invoice, supabase, adminSupabase);
        break;
      
      case 'customer.subscription.trial_will_end':
        console.log('Handling trial ending...');
        await handleTrialEnding(event.data.object as Stripe.Subscription, supabase, adminSupabase);
        break;
      
      case 'invoice.upcoming':
        console.log('Handling upcoming invoice...');
        await handleUpcomingInvoice(event.data.object as Stripe.Invoice, supabase, adminSupabase);
        break;
      
      case 'checkout.session.completed':
        console.log('Handling checkout completion...');
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session, supabase, adminSupabase);
        break;
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    console.log('Webhook processed successfully');
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handleSubscriptionChange(subscription: Stripe.Subscription, supabase: any, adminSupabase: any) {
  const customerId = subscription.customer as string;
  const status = subscription.status;
  
  console.log('=== SUBSCRIPTION CHANGE WEBHOOK ===');
  console.log('Customer ID:', customerId);
  console.log('Status:', status);
  
  // Get user by Stripe customer ID from user_state table
  const { data: userState, error: userError } = await supabase
    .from('user_state')
    .select('user_id, stripe_customer_id')
    .eq('stripe_customer_id', customerId)
    .single();

  if (userError || !userState) {
    console.error('User not found for customer:', customerId);
    return;
  }

  const userId = userState.user_id;
  const isActive = ['active', 'trialing'].includes(status);
  const expirationDate = (subscription as any).current_period_end 
    ? new Date((subscription as any).current_period_end * 1000)
    : null;

  // Update user state
  const { error: stateError } = await supabase
    .from('user_state')
    .update({
      active: isActive,
      expiration: expirationDate,
      stripe_customer_id: customerId
    })
    .eq('user_id', userId);

  if (stateError) {
    console.error('Error updating user state:', stateError);
  } else {
    console.log('User state updated successfully:', userId);
  }

  // Get user email from auth.users for email sending
  const { data: { user }, error: authError } = await adminSupabase.auth.admin.getUserById(userId);
  
  if (authError) {
    console.error('Error fetching user auth data:', authError);
    return;
  }

  // Send welcome email for new active subscriptions
  if (status === 'active' && user?.email) {
    try {
      const planName = getPlanName(subscription);
      await EmailService.sendWelcomeEmail(
        user.email, 
        user.user_metadata?.full_name || 'Usuário', 
        planName
      );
      console.log('Welcome email sent successfully');
    } catch (emailError) {
      console.error('Error sending welcome email:', emailError);
    }
  }
}

async function handleSubscriptionCancellation(subscription: Stripe.Subscription, supabase: any, adminSupabase: any) {
  const customerId = subscription.customer as string;
  
  console.log('=== SUBSCRIPTION CANCELLATION WEBHOOK ===');
  console.log('Customer ID:', customerId);
  
  // Get user by Stripe customer ID from user_state table
  const { data: userState, error: userError } = await supabase
    .from('user_state')
    .select('user_id, stripe_customer_id')
    .eq('stripe_customer_id', customerId)
    .single();

  if (userError || !userState) {
    console.error('User not found for customer:', customerId);
    return;
  }

  const userId = userState.user_id;

  // Deactivate user
  const { error: stateError } = await supabase
    .from('user_state')
    .update({
      active: false,
      expiration: null,
    })
    .eq('user_id', userId);

  if (stateError) {
    console.error('Error updating user state:', stateError);
  } else {
    console.log('User deactivated successfully:', userId);
  }

  // Send subscription expired email
  if (userState.stripe_customer_id) {
    const { data: { user } } = await adminSupabase.auth.admin.getUserById(userId);
    if (user?.email) {
      try {
        await EmailService.sendSubscriptionExpiredEmail(
          user.email, 
          user.user_metadata?.full_name || 'Usuário'
        );
        console.log('Expiration email sent successfully');
      } catch (emailError) {
        console.error('Error sending expiration email:', emailError);
      }
    }
  }
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice, supabase: any, adminSupabase: any) {
  const customerId = invoice.customer as string;
  
  try {
    console.log('=== INVOICE PAYMENT SUCCEEDED WEBHOOK ===');
    console.log('Customer ID:', customerId);
    console.log('Invoice ID:', invoice.id);
    console.log('Invoice status:', invoice.status);
    
    // Get customer details from Stripe to get email
    const customer = await stripe.customers.retrieve(customerId);
    
    if (customer.deleted) {
      console.error('Customer was deleted:', customerId);
      return;
    }

    const customerEmail = (customer as any).email;
    if (!customerEmail) {
      console.error('No email found for customer:', customerId);
      return;
    }

    console.log('Customer email:', customerEmail);

    // First, try to find user by email in auth.users
    const { data: { users }, error: authError } = await adminSupabase.auth.admin.listUsers();
    
    if (authError) {
      console.error('Error listing users:', authError);
      return;
    }

    const user = users.find((u: any) => u.email === customerEmail);
    if (!user) {
      console.error('No user found for email:', customerEmail);
      return;
    }

    const userId = user.id;
    console.log('Found user by email:', userId);

    // Determine if this is a subscription or one-time payment
    let isActive = true;
    let expirationDate = null;
    
    if ((invoice as any).subscription) {
      // This is a subscription payment
      const subscription = await stripe.subscriptions.retrieve((invoice as any).subscription as string);
      isActive = ['active', 'trialing'].includes(subscription.status);
      if ((subscription as any).current_period_end) {
        expirationDate = new Date((subscription as any).current_period_end * 1000).toISOString();
      }
      console.log('Subscription payment - Active:', isActive, 'Expiration:', expirationDate);
    } else {
      // This is a one-time payment
      isActive = true;
      // Set expiration to 1 year from now for one-time payments
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
      expirationDate = oneYearFromNow.toISOString();
      console.log('One-time payment - Active:', isActive, 'Expiration:', expirationDate);
    }

    // Use upsert to activate user (create if doesn't exist, update if exists)
    const { error: upsertError } = await adminSupabase
      .from('user_state')
      .upsert({
        user_id: userId,
        active: isActive,
        expiration: expirationDate,
        stripe_customer_id: customerId
      }, {
        onConflict: 'user_id'
      });

    if (upsertError) {
      console.error('Error upserting user state:', upsertError);
      return;
    }

    console.log('User activated successfully:', userId, 'Active:', isActive);

    // Send welcome email if we have an email and user is active
    if (customerEmail && isActive) {
      try {
        const planName = getPlanNameFromInvoice(invoice);
        await EmailService.sendWelcomeEmail(
          customerEmail, 
          user.user_metadata?.full_name || 'Usuário', // Will be updated when user completes profile
          planName
        );
        console.log('Welcome email sent successfully');
      } catch (emailError) {
        console.error('Error sending welcome email:', emailError);
      }
    }

  } catch (error) {
    console.error('Error handling payment success:', error);
  }
}

async function handlePaymentFailed(invoice: Stripe.Invoice, supabase: any, adminSupabase: any) {
  const customerId = invoice.customer as string;
  
  // Get user by Stripe customer ID from user_state table
  const { data: userState, error: userError } = await supabase
    .from('user_state')
    .select('user_id, stripe_customer_id')
    .eq('stripe_customer_id', customerId)
    .single();

  if (userError || !userState) {
    console.error('User not found for customer:', customerId);
    return;
  }

  const userId = userState.user_id;

  // Deactivate user due to payment failure
  const { error: stateError } = await supabase
    .from('user_state')
    .update({
      active: false,
      expiration: null,
    })
    .eq('user_id', userId);

  if (stateError) {
    console.error('Error updating user state:', stateError);
  }
}

async function handleTrialEnding(subscription: Stripe.Subscription, supabase: any, adminSupabase: any) {
  const customerId = subscription.customer as string;
  
  // Get user by Stripe customer ID from user_state table
  const { data: userState, error: userError } = await supabase
    .from('user_state')
    .select('user_id, stripe_customer_id')
    .eq('stripe_customer_id', customerId)
    .single();

  if (userError || !userState) {
    console.error('User not found for customer:', customerId);
    return;
  }

  const userId = userState.user_id;

  // Send trial ending notification
  if (userState.stripe_customer_id) {
    const { data: { user } } = await adminSupabase.auth.admin.getUserById(userId);
    if (user?.email) {
      const trialEndDate = (subscription as any).trial_end 
        ? new Date((subscription as any).trial_end * 1000)
        : new Date();
      
      await EmailService.sendExpirationWarningEmail(
        user.email, 
        user.user_metadata?.full_name || 'Usuário', 
        trialEndDate
      );
    }
  }
}

async function handleUpcomingInvoice(invoice: Stripe.Invoice, supabase: any, adminSupabase: any) {
  const customerId = invoice.customer as string;
  
  // Get user by Stripe customer ID from user_state table
  const { data: userState, error: userError } = await supabase
    .from('user_state')
    .select('user_id, stripe_customer_id')
    .eq('stripe_customer_id', customerId)
    .single();

  if (userError || !userState) {
    console.error('User not found for customer:', customerId);
    return;
  }

  const userId = userState.user_id;

  // Check if this is a subscription renewal (not first payment)
  if ((invoice as any).subscription) {
    const subscription = await stripe.subscriptions.retrieve((invoice as any).subscription as string);
    
    // Send expiration warning 7 days before renewal
    const renewalDate = new Date((subscription as any).current_period_end * 1000);
    const warningDate = new Date(renewalDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    const now = new Date();
    
    if (now >= warningDate && now <= renewalDate && userState.stripe_customer_id) {
      const { data: { user } } = await adminSupabase.auth.admin.getUserById(userId);
      if (user?.email) {
        await EmailService.sendExpirationWarningEmail(
          user.email, 
          user.user_metadata?.full_name || 'Usuário', 
          renewalDate
        );
      }
    }
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session, supabase: any, adminSupabase: any) {
  const customerId = session.customer as string;
  
  console.log('=== CHECKOUT COMPLETED WEBHOOK ===');
  console.log('Customer ID:', customerId);
  console.log('Session:', session.id);
  
  try {
    // Get customer details from Stripe to get email
    const customer = await stripe.customers.retrieve(customerId);
    if (customer.deleted) {
      console.error('Customer was deleted:', customerId);
      return;
    }
    
    const customerEmail = (customer as any).email;
    if (!customerEmail) {
      console.error('No email found for customer:', customerId);
      return;
    }
    
    console.log('Looking for user with email:', customerEmail);
    
    // Get user from auth.users by email
    const { data: { users }, error: authError } = await adminSupabase.auth.admin.listUsers();
    if (authError) {
      console.error('Error listing users:', authError);
      return;
    }
    
    const user = users.find((u: any) => u.email === customerEmail);
    if (!user) {
      console.error('No user found for email:', customerEmail);
      return;
    }
    
    const userId = user.id;
    console.log('Found user by email:', userId);
    
    // Check if this is a subscription or one-time payment
    const mode = session.mode;
    let isActive = false;
    let expirationDate = null;
    
    if (mode === 'subscription') {
      // For subscriptions, get the subscription details
      const subscriptionId = session.subscription as string;
      if (subscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);
        isActive = ['active', 'trialing'].includes(subscription.status);
        if ((subscription as any).current_period_end) {
          expirationDate = new Date((subscription as any).current_period_end * 1000).toISOString();
        }
      }
    } else if (mode === 'payment') {
      // For one-time payments, activate immediately
      isActive = true;
      // Set expiration to 1 year from now for one-time payments
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
      expirationDate = oneYearFromNow.toISOString();
    }
    
    // Use upsert to create or update user_state record
    const { error: upsertError } = await adminSupabase
      .from('user_state')
      .upsert({
        user_id: userId,
        active: isActive,
        expiration: expirationDate,
        stripe_customer_id: customerId
      }, {
        onConflict: 'user_id'
      });
    
    if (upsertError) {
      console.error('Error upserting user state:', upsertError);
      return;
    }
    
    console.log('User state created/updated successfully:', userId, 'Active:', isActive);
    
    // Send welcome email if user is active
    if (isActive && customerEmail) {
      try {
        const planName = mode === 'subscription' ? 'Plano Premium' : 'Pagamento Único';
        await EmailService.sendWelcomeEmail(
          customerEmail, 
          user.user_metadata?.full_name || 'Usuário',
          planName
        );
        console.log('Welcome email sent successfully');
      } catch (emailError) {
        console.error('Error sending welcome email:', emailError);
      }
    }
    
  } catch (error) {
    console.error('Error handling checkout completion:', error);
    return;
  }
}

function getPlanName(subscription: Stripe.Subscription): string {
  // Extract plan name from subscription items
  if (subscription.items.data.length > 0) {
    const item = subscription.items.data[0];
    if (item.price.metadata.plan_name) {
      return item.price.metadata.plan_name;
    }
    
    // Fallback to price description or ID
    if (item.price.nickname) {
      return item.price.nickname;
    }
    
    // Map price IDs to plan names
    const planNames: Record<string, string> = {
      'price_1S2CTBCpAGA8ggPTIWD0yh5E': 'Inscrição Mensal',
      'price_1S2CTQCpAGA8ggPT7BBFONql': 'Inscrição Anual'
    };
    
    return planNames[item.price.id] || 'Plano Premium';
  }
  
  return 'Plano Premium';
}

function getPlanNameFromInvoice(invoice: Stripe.Invoice): string {
  // Extract plan name from invoice line items
  if (invoice.lines.data.length > 0) {
    const item = invoice.lines.data[0];
    const priceId = (item as any).price?.id;
    
    if (priceId) {
      // Map price IDs to plan names
      const planNames: Record<string, string> = {
        'price_1S2CTBCpAGA8ggPTIWD0yh5E': 'Inscrição Mensal',
        'price_1S2CTQCpAGA8ggPT7BBFONql': 'Inscrição Anual'
      };
      
      return planNames[priceId] || 'Plano Premium';
    }
  }
  
  return 'Plano Premium';
}
