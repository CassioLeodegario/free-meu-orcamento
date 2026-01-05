import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { userStateService } from '@/lib/user-state';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    
    // Check if user exists
    const { data: user, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user state
    const userState = await userStateService.getUserState(userId);
    const isActive = await userStateService.isUserActive(userId);

    return NextResponse.json({
      userId,
      isActive,
      userState,
    });
  } catch (error) {
    console.error('Error getting user status:', error);
    return NextResponse.json(
      { error: 'Failed to get user status' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, active, expiration } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    
    // Check if user exists
    const { data: user, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Update user state
    const success = await userStateService.updateUserState(
      userId, 
      active, 
      expiration
    );

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to update user state' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'User state updated successfully',
    });
  } catch (error) {
    console.error('Error updating user status:', error);
    return NextResponse.json(
      { error: 'Failed to update user status' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    
    // Check if user exists
    const { data: user, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Create user state if it doesn't exist
    const success = await userStateService.createUserState(userId);

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to create user state' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'User state created successfully',
    });
  } catch (error) {
    console.error('Error creating user status:', error);
    return NextResponse.json(
      { error: 'Failed to create user status' },
      { status: 500 }
    );
  }
}
