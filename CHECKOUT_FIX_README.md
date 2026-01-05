# 🔧 Checkout System Fix Guide

## 🚨 **Current Issue**
The checkout system is failing because it's trying to query a non-existent `users` table. Your project uses **Supabase Auth** which stores user data in `auth.users`, not a custom `users` table.

## ✅ **What I Fixed**

1. **Updated Checkout API** (`src/app/api/create-checkout-session/route.ts`)
   - Now queries `auth.users` for user data
   - Stores Stripe customer ID in `user_state` table
   - Fixed type issues

2. **Updated Webhook** (`src/app/api/webhooks/stripe/route.ts`)
   - Now queries `user_state` table instead of non-existent `users` table
   - Uses `stripe_customer_id` field to link users
   - Gets user email from `auth.users` for email sending

3. **Updated UserState Interface** (`src/lib/user-state.ts`)
   - Added `stripe_customer_id` field

## 🗄️ **Database Setup Required**

### Step 1: Add stripe_customer_id to user_state table

Run this SQL in your **Supabase SQL Editor**:

```sql
-- Add stripe_customer_id column to user_state table
ALTER TABLE public.user_state 
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT;

-- Add index for better performance
CREATE INDEX IF NOT EXISTS idx_user_state_stripe_customer_id 
ON public.user_state(stripe_customer_id);

-- Add comment for documentation
COMMENT ON COLUMN public.user_state.stripe_customer_id IS 'Stripe customer ID for payment processing';
```

### Step 2: Verify your tables exist

Make sure you have these tables in Supabase:

1. **`user_state`** table (created from the webhook setup)
2. **`orcamentos`** table (for your quotes)

## 🧪 **Test the Fix**

### 1. Start your development server
```bash
npm run dev
```

### 2. Go to pricing page
Navigate to `/pricing`

### 3. Click "Escolher Plano"
The checkout should now work without the 500 error.

### 4. Check browser console
Look for these log messages:
- "Creating checkout session for: ..."
- "Using price ID: ..."
- "Checkout session created successfully: ..."

## 🔍 **Troubleshooting**

### If you still get errors:

1. **Check Supabase Logs**
   - Go to Supabase Dashboard > Logs
   - Look for errors in the checkout API

2. **Verify Environment Variables**
   ```bash
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   RESEND_API_KEY=re_...
   ```

3. **Check Database Permissions**
   - Ensure your Supabase service role has access to `user_state` table
   - Verify RLS (Row Level Security) policies are correct

### Common Issues:

1. **"User not found" errors**
   - Make sure `user_state` table exists
   - Check that `stripe_customer_id` column was added

2. **Permission denied errors**
   - Check Supabase RLS policies
   - Verify service role permissions

## 📋 **Current Status**

- ✅ **Pricing Page**: Clean, single button design
- ✅ **Checkout API**: Fixed to work with Supabase
- ✅ **Webhook System**: Updated to use correct tables
- ✅ **Email System**: Fully implemented with Resend
- ⚠️ **Database**: Needs `stripe_customer_id` field added

## 🚀 **Next Steps After Fix**

1. **Test checkout flow** - Create a test subscription
2. **Verify webhook processing** - Check Stripe dashboard
3. **Test email sending** - Use the test email endpoint
4. **Monitor user state updates** - Check `user_state` table

## 📞 **Need Help?**

If you're still having issues:

1. Check the browser console for specific error messages
2. Look at your Supabase logs
3. Verify all environment variables are set
4. Make sure the database migration was successful

The checkout should work once you add the `stripe_customer_id` field to your `user_state` table!
