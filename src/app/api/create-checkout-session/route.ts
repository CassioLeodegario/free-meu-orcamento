import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-08-27.basil',
});

export async function POST(request: NextRequest) {
  try {
    console.log('=== CHECKOUT API CALLED ===');
    
    const { planId, userId, successUrl, cancelUrl } = await request.json();

    console.log('Creating checkout session for:', { planId, userId, successUrl, cancelUrl });

    if (!planId || !successUrl || !cancelUrl) {
      console.error('Missing required fields:', { planId, successUrl, cancelUrl });
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Define price IDs based on plan
    const priceIds = {
      monthly: 'price_1S2CTBCpAGA8ggPTIWD0yh5E',
      annual: 'price_1S2CTQCpAGA8ggPT7BBFONql'
    };

    const priceId = priceIds[planId as keyof typeof priceIds];
    
    if (!priceId) {
      console.error('Invalid plan ID:', planId);
      return NextResponse.json(
        { error: 'Invalid plan ID' },
        { status: 400 }
      );
    }

    console.log('Using price ID:', priceId);
    console.log('Stripe secret key exists:', !!process.env.STRIPE_SECRET_KEY);

    // Test basic Stripe connection first
    console.log('Testing Stripe connection...');
    try {
      const testPrices = await stripe.prices.list({ limit: 1 });
      console.log('Stripe connection test successful, found prices:', testPrices.data.length);
    } catch (testError) {
      console.error('Stripe connection test failed:', testError);
      throw testError;
    }

    // Create minimal checkout session
    console.log('Creating minimal checkout session...');
    const session = await stripe.checkout.sessions.create({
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
    } as any);

    console.log('Checkout session created successfully:', session.id);
    console.log('Checkout URL:', session.url);

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error('Error creating checkout session:', error);
    console.error('Error details:', {
      message: error.message,
      type: error.type,
      code: error.code,
      statusCode: error.statusCode,
      stack: error.stack
    });
    return NextResponse.json(
      { error: 'Failed to create checkout session', details: error.message },
      { status: 500 }
    );
  }
}
