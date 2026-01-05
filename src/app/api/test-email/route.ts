import { NextRequest, NextResponse } from 'next/server';
import { EmailService } from '@/lib/email-service';

export async function POST(request: NextRequest) {
  try {
    const { email, type } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    let success = false;

    switch (type) {
      case 'welcome':
        success = await EmailService.sendWelcomeEmail(email, 'Usuário Teste', 'Plano Premium');
        break;
      case 'expiration-warning':
        success = await EmailService.sendExpirationWarningEmail(email, 'Usuário Teste', new Date());
        break;
      case 'expired':
        success = await EmailService.sendSubscriptionExpiredEmail(email, 'Usuário Teste');
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid email type. Use: welcome, expiration-warning, or expired' },
          { status: 400 }
        );
    }

    if (success) {
      return NextResponse.json({
        success: true,
        message: `${type} email sent successfully to ${email}`,
      });
    } else {
      return NextResponse.json(
        { error: 'Failed to send email' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error testing email:', error);
    return NextResponse.json(
      { error: 'Failed to test email' },
      { status: 500 }
    );
  }
}
