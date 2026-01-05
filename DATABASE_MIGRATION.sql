-- Comprehensive Database Migration for User Activation System
-- Run this in your Supabase SQL editor

-- Create user_state table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_state (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    active BOOLEAN DEFAULT FALSE,
    expiration TIMESTAMP WITH TIME ZONE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    stripe_customer_id TEXT,
    UNIQUE(user_id)
);

-- Add stripe_customer_id column if it doesn't exist
ALTER TABLE public.user_state 
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT;

-- Add index for better performance on stripe_customer_id lookups
CREATE INDEX IF NOT EXISTS idx_user_state_stripe_customer_id 
ON public.user_state(stripe_customer_id);

-- Add index for user_id lookups
CREATE INDEX IF NOT EXISTS idx_user_state_user_id 
ON public.user_state(user_id);

-- Add index for active status lookups
CREATE INDEX IF NOT EXISTS idx_user_state_active 
ON public.user_state(active);

-- Enable Row Level Security
ALTER TABLE public.user_state ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_state table

-- Policy 1: Users can read their own state
CREATE POLICY "Users can read own state" ON public.user_state
    FOR SELECT USING (auth.uid() = user_id);

-- Policy 2: Users can update their own state (for basic updates)
CREATE POLICY "Users can update own state" ON public.user_state
    FOR UPDATE USING (auth.uid() = user_id);

-- Policy 3: Service role can perform all operations (for webhooks)
CREATE POLICY "Service role full access" ON public.user_state
    FOR ALL USING (auth.role() = 'service_role');

-- Policy 4: Allow insert for new users
CREATE POLICY "Allow insert for new users" ON public.user_state
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Grant necessary permissions
GRANT ALL ON public.user_state TO service_role;
GRANT SELECT, UPDATE ON public.user_state TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE public.user_state IS 'Stores user subscription and activation status';
COMMENT ON COLUMN public.user_state.active IS 'Whether the user has an active subscription';
COMMENT ON COLUMN public.user_state.expiration IS 'When the subscription expires (null for unlimited)';
COMMENT ON COLUMN public.user_state.stripe_customer_id IS 'Stripe customer ID for payment processing';
COMMENT ON COLUMN public.user_state.user_id IS 'Reference to auth.users table';

-- ORCAMENTOS TABLE RLS POLICIES
-- Enable RLS on orcamentos table
ALTER TABLE public.orcamentos ENABLE ROW LEVEL SECURITY;

-- Policy 1: Users can read their own orcamentos
CREATE POLICY "Users can read own orcamentos" ON public.orcamentos
    FOR SELECT USING (auth.uid() = user_id);

-- Policy 2: Users can insert their own orcamentos
CREATE POLICY "Users can insert own orcamentos" ON public.orcamentos
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy 3: Users can update their own orcamentos
CREATE POLICY "Users can update own orcamentos" ON public.orcamentos
    FOR UPDATE USING (auth.uid() = user_id);

-- Policy 4: Users can delete their own orcamentos
CREATE POLICY "Users can delete own orcamentos" ON public.orcamentos
    FOR DELETE USING (auth.uid() = user_id);

-- Policy 5: Service role can perform all operations
CREATE POLICY "Service role full access to orcamentos" ON public.orcamentos
    FOR ALL USING (auth.role() = 'service_role');

-- Grant necessary permissions for orcamentos table
GRANT ALL ON public.orcamentos TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orcamentos TO authenticated;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_orcamentos_user_id 
ON public.orcamentos(user_id);

CREATE INDEX IF NOT EXISTS idx_orcamentos_created_at 
ON public.orcamentos(created_at);

-- Add comments for orcamentos table
COMMENT ON TABLE public.orcamentos IS 'Stores user orcamentos (budget estimates)';
COMMENT ON COLUMN public.orcamentos.user_id IS 'Reference to auth.users table';

-- Add hash column to orcamentos table for public sharing
ALTER TABLE public.orcamentos 
ADD COLUMN IF NOT EXISTS hash TEXT;

-- Add index for hash column for faster lookups
CREATE INDEX IF NOT EXISTS idx_orcamentos_hash ON public.orcamentos(hash);

-- Add unique constraint on hash to ensure no duplicates
ALTER TABLE public.orcamentos 
ADD CONSTRAINT IF NOT EXISTS orcamentos_hash_unique UNIQUE(hash);

-- Add comment for documentation
COMMENT ON COLUMN public.orcamentos.hash IS 'Unique hash for public sharing of orçamentos';

-- Insert a default state for existing users if needed (optional)
-- This can be run manually if you want to create states for existing users
/*
INSERT INTO public.user_state (user_id, active, expiration, stripe_customer_id)
SELECT id, false, null, null
FROM auth.users
WHERE id NOT IN (SELECT user_id FROM public.user_state);
*/
