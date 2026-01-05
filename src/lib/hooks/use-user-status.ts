import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';

export interface UserStatus {
  isActive: boolean;
  expiration: string | null;
  isLoading: boolean;
  error: string | null;
}

export function useUserStatus() {
  const [status, setStatus] = useState<UserStatus>({
    isActive: false,
    expiration: null,
    isLoading: true,
    error: null,
  });
  
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function checkUserStatus() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        
        if (authError || !user) {
          setStatus({
            isActive: false,
            expiration: null,
            isLoading: false,
            error: 'User not authenticated',
          });
          return;
        }

        // Check user state in database
        const { data: userState, error: stateError } = await supabase
          .from('user_state')
          .select('active, expiration')
          .eq('user_id', user.id)
          .single();

        if (stateError) {
          console.error('Error fetching user state:', stateError);
          setStatus({
            isActive: false,
            expiration: null,
            isLoading: false,
            error: 'Failed to fetch user status',
          });
          return;
        }

        if (!userState) {
          // No user state found, redirect to pricing
          router.push('/pricing');
          return;
        }

        const isActive = userState.active;
        const expiration = userState.expiration;

        setStatus({
          isActive,
          expiration,
          isLoading: false,
          error: null,
        });

        // If user is not active, redirect to pricing
        if (!isActive) {
          router.push('/pricing');
        }

      } catch (error) {
        console.error('Error checking user status:', error);
        setStatus({
          isActive: false,
          expiration: null,
          isLoading: false,
          error: 'Failed to check user status',
        });
      }
    }

    checkUserStatus();
  }, [supabase.auth, router]);

  return status;
}
