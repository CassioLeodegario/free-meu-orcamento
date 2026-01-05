import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface EmailData {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export class EmailService {
  private static fromEmail = 'noreply@meuorcamento.com';

  /**
   * Send welcome email for successful subscription
   */
  static async sendWelcomeEmail(userEmail: string, userName: string, planName: string): Promise<boolean> {
    try {
      const subject = 'Bem-vindo ao Meu Orçamento! 🎉';
      const html = this.generateWelcomeEmailHTML(userName, planName, userEmail);

      const result = await resend.emails.send({
        from: this.fromEmail,
        to: userEmail,
        subject,
        html,
      });

      console.log('Welcome email sent successfully:', result);
      return true;
    } catch (error) {
      console.error('Error sending welcome email:', error);
      return false;
    }
  }

  /**
   * Send subscription expiration warning email
   */
  static async sendExpirationWarningEmail(userEmail: string, userName: string, expirationDate: Date): Promise<boolean> {
    try {
      const subject = '⚠️ Sua assinatura expira em breve';
      const html = this.generateExpirationWarningHTML(userName, expirationDate);

      const result = await resend.emails.send({
        from: this.fromEmail,
        to: userEmail,
        subject,
        html,
      });

      console.log('Expiration warning email sent successfully:', result);
      return true;
    } catch (error) {
      console.error('Error sending expiration warning email:', error);
      return false;
    }
  }

  /**
   * Send subscription expired email
   */
  static async sendSubscriptionExpiredEmail(userEmail: string, userName: string): Promise<boolean> {
    try {
      const subject = '❌ Sua assinatura expirou';
      const html = this.generateSubscriptionExpiredHTML(userName);

      const result = await resend.emails.send({
        from: this.fromEmail,
        to: userEmail,
        subject,
        html,
      });

      console.log('Subscription expired email sent successfully:', result);
      return true;
    } catch (error) {
      console.error('Error sending subscription expired email:', error);
      return false;
    }
  }

  /**
   * Generate welcome email HTML
   */
  private static generateWelcomeEmailHTML(userName: string, planName: string, userEmail: string): string {
    return `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Bem-vindo ao Meu Orçamento</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8fafc;
          }
          .container {
            background-color: white;
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            color: white;
            padding: 20px;
            border-radius: 12px;
            margin-bottom: 30px;
          }
          .logo h1 {
            margin: 0;
            font-size: 28px;
            font-weight: bold;
          }
          .welcome-text {
            font-size: 18px;
            color: #4b5563;
            margin-bottom: 25px;
          }
          .plan-info {
            background-color: #f3f4f6;
            padding: 20px;
            border-radius: 8px;
            margin: 25px 0;
            border-left: 4px solid #3b82f6;
          }
          .features {
            margin: 25px 0;
          }
          .feature-item {
            display: flex;
            align-items: center;
            margin: 10px 0;
            padding: 8px 0;
          }
          .feature-icon {
            color: #10b981;
            margin-right: 12px;
            font-size: 18px;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            color: white;
            padding: 15px 30px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: bold;
            margin: 20px 0;
            text-align: center;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">
              <h1>🎉 Bem-vindo ao Meu Orçamento!</h1>
            </div>
          </div>
          
          <div class="welcome-text">
            <p>Olá <strong>${userName}</strong>!</p>
            <p>Parabéns! Sua assinatura do <strong>${planName}</strong> foi ativada com sucesso.</p>
            <p>Agora você tem acesso completo a todas as funcionalidades premium do Meu Orçamento!</p>
          </div>
          
          <div class="plan-info">
            <h3>📋 O que está incluído no seu plano:</h3>
            <ul>
              <li>Orçamentos ilimitados</li>
              <li>Relatórios avançados</li>
              <li>Integração com sistemas</li>
              <li>Suporte prioritário</li>
            </ul>
          </div>
          
          <div class="features">
            <h3>🚀 Funcionalidades Premium:</h3>
            <div class="feature-item">
              <span class="feature-icon">✅</span>
              <span>Criar orçamentos ilimitados</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">✅</span>
              <span>Relatórios detalhados e análises</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">✅</span>
              <span>Integração com CRM e ERP</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">✅</span>
              <span>Gerenciar clientes e histórico</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">✅</span>
              <span>Exportar em PDF profissional</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">✅</span>
              <span>Usar templates personalizáveis</span>
            </div>
            <div class="feature-item">
              <span class="feature-icon">✅</span>
              <span>Acesso prioritário a novas funcionalidades</span>
            </div>
          </div>
          
          <div style="text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://meuorcamento.com'}" class="cta-button">
              🚀 Começar a Usar
            </a>
          </div>
          
          <p style="margin-top: 30px; color: #6b7280;">
            Se você tiver alguma dúvida ou precisar de ajuda, nossa equipe de suporte está sempre disponível para ajudar!
          </p>
          
          <div class="footer">
            <p>© 2024 Meu Orçamento. Todos os direitos reservados.</p>
            <p>Este email foi enviado para ${userEmail}</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate expiration warning email HTML
   */
  private static generateExpirationWarningHTML(userName: string, expirationDate: Date): string {
    const formattedDate = expirationDate.toLocaleDateString('pt-BR');
    
    return `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Assinatura Expira em Breve</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8fafc;
          }
          .container {
            background-color: white;
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .warning-logo {
            background: linear-gradient(135deg, #f59e0b, #ef4444);
            color: white;
            padding: 20px;
            border-radius: 12px;
            margin-bottom: 30px;
          }
          .warning-logo h1 {
            margin: 0;
            font-size: 28px;
            font-weight: bold;
          }
          .warning-text {
            font-size: 18px;
            color: #dc2626;
            margin-bottom: 25px;
            text-align: center;
          }
          .expiration-info {
            background-color: #fef3c7;
            padding: 20px;
            border-radius: 8px;
            margin: 25px 0;
            border-left: 4px solid #f59e0b;
            text-align: center;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            color: white;
            padding: 15px 30px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: bold;
            margin: 20px 0;
            text-align: center;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="warning-logo">
              <h1>⚠️ Aviso Importante</h1>
            </div>
          </div>
          
          <p class="warning-text">
            Olá <strong>${userName}</strong>! 
            Sua assinatura expira em breve.
          </p>
          
          <div class="expiration-info">
            <h3>📅 Data de Expiração: ${formattedDate}</h3>
            <p>Para continuar aproveitando todas as funcionalidades premium, renove sua assinatura antes da data de expiração.</p>
          </div>
          
          <p style="margin: 25px 0; color: #6b7280;">
            Não perca acesso a:
          </p>
          
          <ul style="color: #6b7280; margin: 20px 0;">
            <li>✅ Orçamentos ilimitados</li>
            <li>✅ Histórico completo</li>
            <li>✅ Gestão de clientes</li>
            <li>✅ Exportação em PDF</li>
            <li>✅ Templates personalizáveis</li>
          </ul>
          
          <div style="text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://meuorcamento.com'}/pricing" class="cta-button">
              🔄 Renovar Assinatura
            </a>
          </div>
          
          <p style="margin-top: 30px; color: #6b7280;">
            Se você tiver alguma dúvida sobre sua assinatura, entre em contato conosco!
          </p>
          
          <div class="footer">
            <p>© 2024 Meu Orçamento. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate subscription expired email HTML
   */
  private static generateSubscriptionExpiredHTML(userName: string): string {
    return `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Assinatura Expirada</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8fafc;
          }
          .container {
            background-color: white;
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .expired-logo {
            background: linear-gradient(135deg, #ef4444, #dc2626);
            color: white;
            padding: 20px;
            border-radius: 12px;
            margin-bottom: 30px;
          }
          .expired-logo h1 {
            margin: 0;
            font-size: 28px;
            font-weight: bold;
          }
          .expired-text {
            font-size: 18px;
            color: #dc2626;
            margin-bottom: 25px;
            text-align: center;
          }
          .info-box {
            background-color: #fef2f2;
            padding: 20px;
            border-radius: 8px;
            margin: 25px 0;
            border-left: 4px solid #ef4444;
          }
          .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            color: white;
            padding: 15px 30px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: bold;
            margin: 20px 0;
            text-align: center;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="expired-logo">
              <h1>❌ Assinatura Expirada</h1>
            </div>
          </div>
          
          <p class="expired-text">
            Olá <strong>${userName}</strong>! 
            Sua assinatura expirou.
          </p>
          
          <div class="info-box">
            <h3>📋 Status: Assinatura Expirada</h3>
            <p>Você não tem mais acesso às funcionalidades premium. Para continuar usando todos os recursos, renove sua assinatura.</p>
          </div>
          
          <p style="margin: 25px 0; color: #6b7280;">
            Funcionalidades que você perdeu:
          </p>
          
          <ul style="color: #6b7280; margin: 20px 0;">
            <li>❌ Orçamentos ilimitados</li>
            <li>❌ Histórico completo</li>
            <li>❌ Gestão de clientes</li>
            <li>❌ Exportação em PDF</li>
            <li>❌ Templates personalizáveis</li>
          </ul>
          
          <div style="text-align: center;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://meuorcamento.com'}/pricing" class="cta-button">
              🔄 Reativar Assinatura
            </a>
          </div>
          
          <p style="margin-top: 30px; color: #6b7280;">
            Temos planos flexíveis para atender suas necessidades. Entre em contato se precisar de ajuda!
          </p>
          
          <div class="footer">
            <p>© 2024 Meu Orçamento. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}
