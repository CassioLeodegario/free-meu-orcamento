import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';

export async function POST(request: NextRequest) {
  try {
    console.log('=== MANUAL WEBHOOK TEST ===');
    
    const { userId, customerId } = await request.json();
    
    if (!userId || !customerId) {
      return NextResponse.json({ 
        error: 'Missing userId or customerId' 
      }, { status: 400 });
    }
    
    console.log('Testing webhook logic for:', { userId, customerId });
    
    const adminSupabase = createAdminClient();
    
    // Simulate the webhook logic - activate user
    const { error: updateError } = await adminSupabase
      .from('user_state')
      .update({
        active: true,
        stripe_customer_id: customerId,
        expiration: null
      })
      .eq('user_id', userId);
    
    if (updateError) {
      console.error('Update error:', updateError);
      return NextResponse.json({ 
        error: 'Failed to update user state',
        details: updateError
      }, { status: 500 });
    }
    
    console.log('User activated successfully via manual webhook test');
    
    return NextResponse.json({ 
      success: true,
      message: 'User activated successfully',
      userId,
      customerId
    });
    
  } catch (error: any) {
    console.error('Manual webhook test failed:', error);
    return NextResponse.json({ 
      error: 'Manual webhook test failed',
      message: error.message
    }, { status: 500 });
  }
}
