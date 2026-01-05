import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET(request: NextRequest) {
  try {
    console.log('=== TESTING ORCAMENTOS TABLE ===');
    
    const supabase = await createClient();
    
    // Check if user is authenticated
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      console.log('No authenticated user found');
      return NextResponse.json({ 
        error: 'No authenticated user',
        userError 
      }, { status: 401 });
    }
    
    console.log('Authenticated user:', user.id);
    
    // Try to get all orcamentos (without user filter first)
    const { data: allOrcamentos, error: allError } = await supabase
      .from('orcamentos')
      .select('*')
      .limit(10);
    
    console.log('All orcamentos (first 10):', allOrcamentos);
    console.log('All orcamentos error:', allError);
    
    // Try to get orcamentos for the current user
    const { data: userOrcamentos, error: userOrcamentosError } = await supabase
      .from('orcamentos')
      .select('*')
      .eq('user_id', user.id)
      .limit(10);
    
    console.log('User orcamentos:', userOrcamentos);
    console.log('User orcamentos error:', userOrcamentosError);
    
    // Get count of all orcamentos
    const { count, error: countError } = await supabase
      .from('orcamentos')
      .select('*', { count: 'exact', head: true });
    
    console.log('Total orcamentos count:', count);
    console.log('Count error:', countError);
    
    // Check table structure
    const { data: tableInfo, error: tableError } = await supabase
      .from('orcamentos')
      .select('*')
      .limit(1);
    
    console.log('Table structure sample:', tableInfo);
    console.log('Table structure error:', tableError);
    
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email
      },
      allOrcamentos: allOrcamentos || [],
      userOrcamentos: userOrcamentos || [],
      totalCount: count || 0,
      tableStructure: tableInfo || [],
      errors: {
        allError,
        userOrcamentosError,
        countError,
        tableError
      }
    });
    
  } catch (error: any) {
    console.error('Test orcamentos failed:', error);
    return NextResponse.json({ 
      error: 'Test failed',
      message: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}
