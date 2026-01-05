import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';

export async function GET() {
  try {
    console.log('=== LISTING USER STATES ===');
    
    const adminSupabase = createAdminClient();
    
    const { data: userStates, error } = await adminSupabase
      .from('user_state')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error listing user states:', error);
      return NextResponse.json({ 
        error: 'Failed to list user states',
        details: error
      }, { status: 500 });
    }
    
    console.log('User states found:', userStates?.length || 0);
    
    return NextResponse.json({ 
      success: true,
      userStates: userStates || [],
      count: userStates?.length || 0
    });
    
  } catch (error: any) {
    console.error('List user states failed:', error);
    return NextResponse.json({ 
      error: 'List user states failed',
      message: error.message
    }, { status: 500 });
  }
}
