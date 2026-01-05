'use client'
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { createClient } from '@/utils/supabase/client';
import { toast } from 'sonner';
import { Loader2, Mail, Lock, User } from 'lucide-react';

interface AccountSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  planId: 'monthly' | 'annual';
  onAccountCreated: (userId: string) => void;
}

export default function AccountSetupModal({ 
  isOpen, 
  onClose, 
  planId, 
  onAccountCreated 
}: AccountSetupModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: ''
  });

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      console.log('=== ACCOUNT SETUP STARTED ===');
      console.log('Form data:', formData);
      
      // Create user account
      console.log('Creating user account...');
      const { data: { user }, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName
          }
        }
      });

      if (signUpError) {
        console.error('Sign up error:', signUpError);
        throw signUpError;
      }

      if (!user) {
        console.error('No user returned from signup');
        throw new Error('Failed to create user account');
      }

      console.log('User account created successfully:', user.id);

      // Create initial user state (disabled, 7-day trial)
      console.log('Creating user state record...');
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 7);
      
      const userStateData = {
        user_id: user.id,
        active: false, // Disabled until payment
        expiration: trialEndDate.toISOString(),
        stripe_customer_id: null
      };
      
      console.log('User state data to insert:', userStateData);

      // Use API route to create user state (with admin privileges)
      const response = await fetch('/api/create-user-state', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userStateData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error creating user state via API:', errorData);
        console.error('State error details:', errorData);
        
        // Don't throw error, but log it for debugging
        // The webhook will handle user state creation if needed
      } else {
        const stateData = await response.json();
        console.log('User state created successfully via API:', stateData);
      }

      toast.success('Conta criada com sucesso! Redirecionando para pagamento...');
      
      // Close modal and proceed with checkout
      onClose();
      onAccountCreated(user.id);

    } catch (error: any) {
      console.error('Error creating account:', error);
      toast.error(error.message || 'Erro ao criar conta. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">
            Criar Conta para {planId === 'monthly' ? 'Inscrição Mensal' : 'Inscrição Anual'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Nome Completo</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="fullName"
                type="text"
                placeholder="Seu nome completo"
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                required
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                required
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="password"
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                required
                minLength={6}
                className="pl-10"
              />
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg text-sm text-blue-700 dark:text-blue-300">
            <p>✨ Você terá 7 dias gratuitos para testar a plataforma!</p>
            <p>Após o período gratuito, sua assinatura será ativada automaticamente.</p>
          </div>

          <div className="flex space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Criando...
                </>
              ) : (
                'Criar Conta e Continuar'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
