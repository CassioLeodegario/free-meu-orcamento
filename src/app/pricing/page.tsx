'use client'
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Star, Zap, History, Users, Shield } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { toast } from 'sonner';
import AccountSetupModal from '@/components/AccountSetupModal';

export default function PricingPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual' | null>(null);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const plans = [
    {
      id: 'monthly',
      title: 'Inscrição Mensal',
      price: 'R$ 12,00',
      per: '/ mês',
      description: 'Ideal para testar a plataforma',
      priceId: 'price_1S2CTBCpAGA8ggPTIWD0yh5E',
      checkoutUrl: 'https://buy.stripe.com/test_8x2bJ0bzJg2p2aWcYFdUY05',
      features: [
        'Orçamentos ilimitados',
        'Histórico completo',
        'Gestão de clientes',
        'Suporte por email',
        'Exportação em PDF',
        'Templates personalizáveis'
      ],
      popular: false,
      savings: null
    },
    {
      id: 'annual',
      title: 'Inscrição Anual',
      price: 'R$ 99,00',
      per: '/ ano',
      description: 'Melhor valor - Economia significativa',
      priceId: 'price_1S2CTQCpAGA8ggPT7BBFONql',
      checkoutUrl: 'https://buy.stripe.com/test_4gM4gybzJ7vTcPA0bTdUY04',
      features: [
        'Todas as funcionalidades do plano mensal',
        'Economia de R$ 45 por ano',
        'Acesso prioritário a novas funcionalidades',
        'Suporte prioritário',
        'Backup automático',
        'Integração com ferramentas externas'
      ],
      popular: true,
      savings: '37%'
    }
  ];

  const handlePlanSelection = async (planId: 'monthly' | 'annual') => {
    setSelectedPlan(planId);
    
    try {
      // Check if user is authenticated
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // User is logged in - proceed directly to checkout
        await createCheckoutSession(planId, user.id);
      } else {
        // User is not logged in - show account setup modal
        setShowAccountModal(true);
      }
    } catch (error: any) {
      console.error('Error checking user authentication:', error);
      // Show account setup modal as fallback
      setShowAccountModal(true);
    }
  };

  const handleAccountCreated = async (userId: string) => {
    console.log('Account created successfully, proceeding to checkout with userId:', userId);
    if (selectedPlan) {
      console.log('Selected plan:', selectedPlan);
      await createCheckoutSession(selectedPlan, userId);
    } else {
      console.error('No plan selected');
      toast.error('Erro: Nenhum plano selecionado');
    }
  };

  const createCheckoutSession = async (planId: 'monthly' | 'annual', userId?: string) => {
    console.log('Creating checkout session for plan:', planId, 'userId:', userId);
    setIsLoading(true);
    
    try {
      const requestBody = {
        planId,
        userId,
        successUrl: `${window.location.origin}/welcome`,
        cancelUrl: `${window.location.origin}/pricing`
      };
      
      console.log('Request body:', requestBody);
      
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const responseData = await response.json();
      console.log('Response data:', responseData);
      
      if (!responseData.url) {
        throw new Error('No checkout URL received');
      }
      
      // Redirect to Stripe Checkout
      console.log('Redirecting to:', responseData.url);
      window.location.href = responseData.url;
    } catch (error: any) {
      console.error('Error creating checkout session:', error);
      toast.error(`Erro ao criar sessão de pagamento: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        {/* Header */}
        <div className="bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Crown className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-900 dark:text-white">Meu Orçamento</span>
              </div>
              <Button variant="outline" onClick={() => router.push('/')}>
                Voltar ao App
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Escolha seu plano e{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                desbloqueie todas as funcionalidades
              </span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Transforme a forma como você cria e gerencia orçamentos. Acesso ilimitado a todas as ferramentas profissionais.
            </p>
          </div>

          {/* Benefits Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Orçamentos Ilimitados
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Crie quantos orçamentos quiser sem restrições
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <History className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Histórico Completo
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Acesse todos os seus orçamentos a qualquer momento
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Gestão de Clientes
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Organize e acompanhe todos os seus clientes
              </p>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <Card 
                key={plan.id}
                className={`relative transition-all duration-200 hover:shadow-lg ${
                  plan.popular 
                    ? 'ring-2 ring-blue-500 shadow-lg scale-105' 
                    : 'hover:scale-105'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2">
                      <Star className="w-4 h-4 mr-2" />
                      Mais Popular
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-4">
                  <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                    {plan.title}
                  </CardTitle>
                  <CardDescription className="text-gray-600 dark:text-gray-300">
                    {plan.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  {/* Price */}
                  <div className="text-center">
                    <div className="flex items-baseline justify-center">
                      <span className="text-4xl font-bold text-gray-900 dark:text-white">
                        {plan.price}
                      </span>
                      <span className="text-lg text-gray-600 dark:text-gray-300 ml-1">
                        {plan.per}
                      </span>
                    </div>
                    {plan.savings && (
                      <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                        Economia de {plan.savings}
                      </p>
                    )}
                    {plan.id === 'annual' && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Economia de R$ 45 por ano vs. plano mensal
                      </p>
                    )}
                  </div>

                  {/* Features */}
                  <div className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                        <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* CTA Button */}
                  <Button
                    onClick={() => handlePlanSelection(plan.id as 'monthly' | 'annual')}
                    disabled={isLoading}
                    className={`w-full h-12 text-lg font-semibold ${
                      plan.popular
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
                        : 'bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-100'
                    }`}
                  >
                    {isLoading && selectedPlan === plan.id ? (
                      'Processando...'
                    ) : (
                      `Escolher Plano ${plan.title}`
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Trust Indicators */}
          <div className="mt-16 text-center">
            <div className="flex items-center justify-center space-x-8 text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5" />
                <span>Pagamento seguro</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="w-5 h-5" />
                <span>7 dias gratuitos</span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>Suporte 24/7</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Account Setup Modal */}
      <AccountSetupModal
        isOpen={showAccountModal}
        onClose={() => setShowAccountModal(false)}
        planId={selectedPlan!}
        onAccountCreated={handleAccountCreated}
      />
    </>
  );
}
