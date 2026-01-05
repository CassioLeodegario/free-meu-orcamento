import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function GET() {
  try {
    console.log('=== TESTING STRIPE CONNECTION ===');
    
    // Check if environment variables are set
    const hasSecretKey = !!process.env.STRIPE_SECRET_KEY;
    const secretKeyPrefix = process.env.STRIPE_SECRET_KEY?.substring(0, 7);
    
    console.log('Stripe secret key exists:', hasSecretKey);
    console.log('Stripe secret key prefix:', secretKeyPrefix);
    
    if (!hasSecretKey) {
      return NextResponse.json({ 
        error: 'STRIPE_SECRET_KEY not found',
        envVars: Object.keys(process.env).filter(key => key.includes('STRIPE'))
      });
    }
    
    // Try to create a Stripe instance
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2025-08-27.basil',
    });
    
    console.log('Stripe instance created successfully');
    
    // Try to list prices to test connection
    const prices = await stripe.prices.list({ limit: 10 });
    
    console.log('Successfully fetched prices:', prices.data.length);
    
    // Check if our specific price IDs exist
    const monthlyPriceId = 'price_1S2CTBCpAGA8ggPTIWD0yh5E';
    const annualPriceId = 'price_1S2CTQCpAGA8ggPT7BBFONql';
    
    const monthlyPrice = prices.data.find(p => p.id === monthlyPriceId);
    const annualPrice = prices.data.find(p => p.id === annualPriceId);
    
    return NextResponse.json({ 
      success: true,
      message: 'Stripe connection successful',
      pricesCount: prices.data.length,
      hasSecretKey,
      secretKeyPrefix,
      priceCheck: {
        monthly: {
          id: monthlyPriceId,
          exists: !!monthlyPrice,
          price: monthlyPrice ? monthlyPrice.unit_amount : null,
          currency: monthlyPrice ? monthlyPrice.currency : null
        },
        annual: {
          id: annualPriceId,
          exists: !!annualPrice,
          price: annualPrice ? annualPrice.unit_amount : null,
          currency: annualPrice ? annualPrice.currency : null
        }
      },
      allPrices: prices.data.map(p => ({
        id: p.id,
        unit_amount: p.unit_amount,
        currency: p.currency,
        recurring: p.recurring
      }))
    });
    
  } catch (error: any) {
    console.error('Stripe test failed:', error);
    return NextResponse.json({ 
      error: 'Stripe test failed',
      message: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}
