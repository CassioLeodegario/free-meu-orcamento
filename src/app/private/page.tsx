import { redirect } from 'next/navigation'

import { createClient } from '@/utils/supabase/server'
import OrcamentosPage from './orcamentos'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { UserStatusGuard } from '@/components/UserStatusGuard'
import { userStateService } from '@/lib/user-state'

export default async function PrivatePage() {
  const supabase = await createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    redirect('/login')
  }

  console.log('User ID:', user.id)

  // Check if user has an active subscription
  const isUserActive = await userStateService.isUserActive(user.id)
  
  // If user is not active, create initial state (for new users)
  if (!isUserActive) {
    await userStateService.createUserState(user.id)
  }

  // Check if we can access the table at all (without any filters)
  const { data: anyOrcamentos, error: anyError } = await supabase
    .from('orcamentos')
    .select('*')
    .limit(5)
  
  console.log('Any orçamentos in table:', anyOrcamentos)
  console.log('Any orçamentos error:', anyError)

  // Try a different approach - check if the table exists in information_schema
  const { data: schemaInfo, error: schemaError } = await supabase
    .from('information_schema.tables')
    .select('table_name, table_schema')
    .eq('table_name', 'orcamentos')
  
  console.log('Schema info:', schemaInfo)
  console.log('Schema error:', schemaError)

  // Try to get count of all rows
  const { count, error: countError } = await supabase
    .from('orcamentos')
    .select('*', { count: 'exact', head: true })
  
  console.log('Total count:', count)
  console.log('Count error:', countError)

  // Try accessing with explicit schema
  const { data: publicOrcamentos, error: publicError } = await supabase
    .from('public.orcamentos')
    .select('*')
    .limit(5)
  
  console.log('Public schema orçamentos:', publicOrcamentos)
  console.log('Public schema error:', publicError)

  // Now fetch orçamentos for the current user
  const { data: orcamentos, error: orcamentosError } = await supabase
    .from('orcamentos')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  console.log('User orçamentos fetched:', orcamentos)
  console.log('User orçamentos error:', orcamentosError)

  if (orcamentosError) {
    console.error('Error fetching orçamentos:', orcamentosError)
  }

  return (
    <ErrorBoundary>
      <UserStatusGuard>
        <OrcamentosPage orcamentos={orcamentos ?? []} />
      </UserStatusGuard>
    </ErrorBoundary>
  )
}
