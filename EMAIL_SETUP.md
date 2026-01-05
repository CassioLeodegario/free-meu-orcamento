# Email Setup Guide - Resend Integration

This guide explains how to set up email functionality using Resend for your Stripe webhook system.

## Overview

The email system automatically sends:
- **Welcome emails** when subscriptions are successfully created
- **Expiration warning emails** 7 days before subscription renewal
- **Subscription expired emails** when subscriptions are cancelled or expire

## Prerequisites

1. **Resend Account**: Sign up at [resend.com](https://resend.com)
2. **Domain Verification**: Verify your domain in Resend dashboard
3. **API Key**: Get your Resend API key from the dashboard

## Environment Variables

Add these to your `.env.local` file:

```bash
RESEND_API_KEY=re_xxxxxxxxxxxx
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

## Domain Setup

### 1. Verify Your Domain in Resend

1. Go to [Resend Dashboard > Domains](https://resend.com/domains)
2. Click "Add Domain"
3. Follow the DNS verification steps
4. Wait for verification to complete

### 2. Update Email Service

Update the `fromEmail` in `src/lib/email-service.ts`:

```typescript
private static fromEmail = 'noreply@yourdomain.com';
```

## Email Templates

The system includes three professionally designed email templates in Portuguese:

### 1. Welcome Email
- Sent when subscription is activated
- Includes plan details and feature list
- Call-to-action button to start using the app

### 2. Expiration Warning Email
- Sent 7 days before subscription renewal
- Shows expiration date
- Reminds users of features they'll lose
- Call-to-action to renew subscription

### 3. Subscription Expired Email
- Sent when subscription expires
- Lists lost features
- Call-to-action to reactivate subscription

## Webhook Events

The webhook now handles these additional events:

- `customer.subscription.trial_will_end` - Trial ending notifications
- `invoice.upcoming` - Renewal warnings

## Testing

### 1. Test Email Service

Use the test endpoint to verify emails are working:

```bash
# Test welcome email
curl -X POST "http://localhost:3000/api/test-email" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "type": "welcome"}'

# Test expiration warning
curl -X POST "http://localhost:3000/api/test-email" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "type": "expiration-warning"}'

# Test subscription expired
curl -X POST "http://localhost:3000/api/test-email" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "type": "expired"}'
```

### 2. Test with Stripe CLI

```bash
# Test subscription creation
stripe trigger customer.subscription.created

# Test trial ending
stripe trigger customer.subscription.trial_will_end

# Test upcoming invoice
stripe trigger invoice.upcoming
```

## Email Customization

### 1. Styling

All emails use inline CSS for maximum compatibility. Key styling features:

- Responsive design
- Modern gradient headers
- Professional color scheme
- Clear call-to-action buttons

### 2. Content

Emails are written in Portuguese and include:

- Personalized greetings with user names
- Plan-specific information
- Feature lists
- Action buttons
- Professional footer

### 3. Localization

To add more languages:

1. Create new methods in `EmailService`
2. Add language detection logic
3. Update webhook handlers

## Monitoring

### 1. Resend Dashboard

Monitor email delivery through:
- [Resend Dashboard > Activity](https://resend.com/activity)
- Delivery rates and bounce tracking
- Email analytics

### 2. Application Logs

Check your application logs for:
- Email sending success/failure
- Webhook processing status
- User state updates

## Troubleshooting

### Common Issues

1. **Emails Not Sending**
   - Verify RESEND_API_KEY is set correctly
   - Check domain verification status
   - Review application logs for errors

2. **Domain Not Verified**
   - Ensure DNS records are correct
   - Wait for DNS propagation (up to 48 hours)
   - Check Resend dashboard for verification status

3. **Webhook Not Processing**
   - Verify webhook endpoint URL
   - Check Stripe webhook configuration
   - Review application logs

### Debug Mode

Enable detailed logging:

```typescript
// In email service
console.log('Sending email to:', userEmail);
console.log('Email result:', result);
```

## Security Considerations

1. **API Key Protection**: Never commit API keys to version control
2. **Domain Verification**: Only send from verified domains
3. **Rate Limiting**: Resend has built-in rate limiting
4. **Bounce Handling**: Monitor and handle bounces appropriately

## Support

For issues with:
- **Resend Integration**: Check [Resend Documentation](https://resend.com/docs)
- **Email Templates**: Review HTML/CSS in email service
- **Webhook Processing**: Check Stripe webhook logs and application logs

## Cost Considerations

Resend pricing:
- **Free Tier**: 3,000 emails/month
- **Paid Plans**: Starting at $20/month for 50,000 emails
- **Pay-as-you-go**: $0.80 per 1,000 emails

Monitor your usage in the Resend dashboard to optimize costs.
