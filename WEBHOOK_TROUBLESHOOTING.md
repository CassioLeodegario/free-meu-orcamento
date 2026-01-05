# Stripe Webhook User Activation Troubleshooting Guide

## Overview
This guide helps troubleshoot issues with the user activation flow after Stripe webhook events.

## Common Issues and Solutions

### 1. Database Table Structure Issues

**Problem**: The `user_state` table doesn't exist or has incorrect structure.

**Solution**: Run the database migration in `DATABASE_MIGRATION.sql` in your Supabase SQL editor.

**Verification**:
```sql
-- Check if table exists
SELECT * FROM information_schema.tables 
WHERE table_name = 'user_state' AND table_schema = 'public';

-- Check table structure
\d user_state
```

### 2. Row Level Security (RLS) Policy Issues

**Problem**: Webhook can't update user_state due to RLS policies.

**Solution**: Ensure the service role has proper access:
```sql
-- Check RLS policies
SELECT * FROM pg_policies WHERE tablename = 'user_state';

-- Verify service role permissions
GRANT ALL ON public.user_state TO service_role;
```

**Verification**: Check if the webhook logs show permission errors.

### 3. Environment Variable Issues

**Problem**: Missing or incorrect environment variables.

**Required Variables**:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
```

**Verification**: Check server logs for "Missing Supabase environment variables" errors.

### 4. Webhook Signature Verification Issues

**Problem**: Webhook signature verification fails.

**Solution**: 
- Verify `STRIPE_WEBHOOK_SECRET` matches your Stripe dashboard
- Check webhook endpoint URL in Stripe dashboard
- Ensure webhook is receiving events

**Verification**: Check webhook logs for "Webhook signature verification failed" errors.

### 5. User Lookup Issues

**Problem**: Webhook can't find user by email.

**Common Causes**:
- User email in Stripe doesn't match Supabase auth.users
- User doesn't exist in Supabase
- Case sensitivity issues

**Solution**: 
- Verify user exists in Supabase auth.users
- Check email format consistency
- Use the test endpoint to debug

### 6. Database Update Issues

**Problem**: User state update fails.

**Common Causes**:
- RLS policy blocking updates
- Invalid user_id format
- Database constraints

**Solution**: Check webhook logs for specific error messages.

## Testing and Debugging

### 1. Use the Test Endpoint

Test user activation manually:
```bash
POST /api/test-user-activation
{
  "userId": "user-uuid",
  "customerId": "cus_xxx",
  "mode": "payment"
}
```

### 2. Check Webhook Logs

Look for these log patterns:
```
=== WEBHOOK RECEIVED ===
Webhook signature verified successfully
Event type: checkout.session.completed
Customer ID: cus_xxx
Looking for user with email: user@example.com
Found user by email: user-uuid
User state created/updated successfully: user-uuid Active: true
```

### 3. Verify Database State

Check user_state table directly:
```sql
SELECT * FROM user_state WHERE user_id = 'user-uuid';
SELECT * FROM user_state WHERE stripe_customer_id = 'cus_xxx';
```

### 4. Test Stripe Webhook

Use Stripe CLI to test webhooks locally:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Step-by-Step Debugging

### Step 1: Verify Webhook Reception
1. Check if webhook is being received
2. Verify signature verification passes
3. Confirm event type is correct

### Step 2: Check User Lookup
1. Verify customer email exists in Stripe
2. Confirm user exists in Supabase auth.users
3. Check email matching logic

### Step 3: Verify Database Update
1. Check RLS policies
2. Verify service role permissions
3. Test database operations manually

### Step 4: Check Email Sending
1. Verify email service configuration
2. Check email service logs
3. Test email sending manually

## Common Error Messages and Solutions

### "Missing stripe signature"
- Check webhook endpoint configuration
- Verify Stripe is sending webhooks

### "Invalid signature"
- Verify `STRIPE_WEBHOOK_SECRET`
- Check webhook endpoint URL

### "User not found for customer"
- Verify user exists in Supabase
- Check email matching logic

### "Error upserting user state"
- Check RLS policies
- Verify service role permissions
- Check database constraints

### "Error sending welcome email"
- Verify email service configuration
- Check email service logs

## Monitoring and Alerts

### Key Metrics to Monitor
1. Webhook reception rate
2. User activation success rate
3. Email sending success rate
4. Database operation success rate

### Recommended Alerts
1. Webhook failure rate > 5%
2. User activation failure rate > 10%
3. Database operation failure rate > 5%

## Support and Resources

### Internal Resources
- Check server logs for detailed error messages
- Use test endpoints for debugging
- Review database migration scripts

### External Resources
- [Stripe Webhook Documentation](https://stripe.com/docs/webhooks)
- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction)

## Quick Fix Checklist

- [ ] Run database migration
- [ ] Verify environment variables
- [ ] Check RLS policies
- [ ] Test webhook endpoint
- [ ] Verify user lookup logic
- [ ] Test database operations
- [ ] Check email service
- [ ] Monitor webhook logs
