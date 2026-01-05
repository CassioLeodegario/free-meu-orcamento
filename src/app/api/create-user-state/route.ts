import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';

export async function POST(request: NextRequest) {
  try {
    console.log('=== CREATE USER STATE API ===');
    
    const { user_id, active, expiration, stripe_customer_id } = await request.json();
    
    console.log('Received data:', { user_id, active, expiration, stripe_customer_id });
    
    if (!user_id) {
      return NextResponse.json({ 
        error: 'Missing user_id' 
      }, { status: 400 });
    }
    
    const adminSupabase = createAdminClient();
    
    console.log('Attempting to create user_state record...');
    
    const { data: insertData, error: insertError } = await adminSupabase
      .from('user_state')
      .insert({
        user_id,
        active,
        expiration,
        stripe_customer_id
      })
      .select()
      .single();
    
    if (insertError) {
      console.error('Insert error:', insertError);
      console.error('Insert error details:', {
        code: insertError.code,
        message: insertError.message,
        details: insertError.details,
        hint: insertError.hint
      });
      
      return NextResponse.json({ 
        error: 'Failed to create user state',
        details: insertError
      }, { status: 500 });
    }
    
    console.log('User state created successfully:', insertData);
    
    return NextResponse.json({ 
      success: true,
      message: 'User state created successfully',
      data: insertData
    });
    
  } catch (error: any) {
    console.error('Create user state failed:', error);
    return NextResponse.json({ 
      error: 'Create user state failed',
      message: error.message
    }, { status: 500 });
  }
}
