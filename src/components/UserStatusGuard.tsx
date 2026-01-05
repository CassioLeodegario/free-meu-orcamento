'use client';

import { useUserStatus } from '@/lib/hooks/use-user-status';
import { Loader2 } from 'lucide-react';

interface UserStatusGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function UserStatusGuard({ children, fallback }: UserStatusGuardProps) {
  const { isActive, isLoading, error } = useUserStatus();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Verificando status da conta...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">Erro ao verificar status: {error}</p>
          <p>Redirecionando para a página de preços...</p>
        </div>
      </div>
    );
  }

  if (!isActive) {
    return fallback || (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-orange-600 mb-4">Sua conta ainda não foi ativada</p>
          <p>Redirecionando para a página de preços...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// HOC para proteger componentes
export function withUserStatusGuard<P extends object>(
  Component: React.ComponentType<P>
) {
  return function ProtectedComponent(props: P) {
    return (
      <UserStatusGuard>
        <Component {...props} />
      </UserStatusGuard>
    );
  };
}
