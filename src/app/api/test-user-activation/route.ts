import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { EmailService } from '@/lib/email-service';

export async function POST(request: NextRequest) {
  try {
    console.log('=== USER ACTIVATION TEST ===');
    
    const { userId, customerId, mode = 'payment' } = await request.json();
    
    if (!userId || !customerId) {
      return NextResponse.json({ 
        error: 'Missing userId or customerId' 
      }, { status: 400 });
    }
    
    console.log('Testing user activation for:', { userId, customerId, mode });
    
    const adminSupabase = createAdminClient();
    
    // Simulate the webhook logic
    let isActive = false;
    let expirationDate = null;
    
    if (mode === 'subscription') {
      // Simulate subscription activation
      isActive = true;
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
      expirationDate = oneYearFromNow.toISOString();
    } else if (mode === 'payment') {
      // Simulate one-time payment activation
      isActive = true;
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
      expirationDate = oneYearFromNow.toISOString();
    }
    
    console.log('Activation settings:', { isActive, expirationDate });
    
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
      console.error('Upsert error:', upsertError);
      return NextResponse.json({ 
        error: 'Failed to update user state',
        details: upsertError
      }, { status: 500 });
    }
    
    // Verify the update was successful
    const { data: userState, error: selectError } = await adminSupabase
      .from('user_state')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (selectError) {
      console.error('Select error after update:', selectError);
      return NextResponse.json({ 
        error: 'Failed to verify user state update',
        details: selectError
      }, { status: 500 });
    }
    
    console.log('User state after update:', userState);
    
    // Get user details for email
    const { data: { user }, error: userError } = await adminSupabase.auth.admin.getUserById(userId);
    
    if (userError) {
      console.error('Error fetching user:', userError);
    } else {
      console.log('User details:', { id: user.id, email: user.email, metadata: user.user_metadata });
    }
    
    // Test email sending (optional)
    if (user?.email && isActive) {
      try {
        const planName = mode === 'subscription' ? 'Plano Premium' : 'Pagamento Único';
        await EmailService.sendWelcomeEmail(
          user.email, 
          user.user_metadata?.full_name || 'Usuário',
          planName
        );
        console.log('Test welcome email sent successfully');
      } catch (emailError) {
        console.error('Error sending test welcome email:', emailError);
      }
    }
    
    return NextResponse.json({ 
      success: true,
      message: 'User activation test completed successfully',
      userId,
      customerId,
      mode,
      isActive,
      expirationDate,
      userState,
      userDetails: user ? {
        id: user.id,
        email: user.email,
        metadata: user.user_metadata
      } : null
    });
    
  } catch (error: any) {
    console.error('User activation test failed:', error);
    return NextResponse.json({ 
      error: 'User activation test failed',
      message: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}
