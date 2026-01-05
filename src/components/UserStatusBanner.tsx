'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Button } from './ui/button'
import { Alert, AlertDescription } from './ui/alert'
import { X, AlertTriangle, Clock, CheckCircle } from 'lucide-react'

interface UserState {
  active: boolean
  expiration: string | null
}

interface UserStatusBannerProps {
  userId: string
  onClose?: () => void
}

export default function UserStatusBanner({ userId, onClose }: UserStatusBannerProps) {
  const [userState, setUserState] = useState<UserState | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const fetchUserState = async () => {
      try {
        const { data: state, error } = await supabase
          .from('user_state')
          .select('active, expiration')
          .eq('user_id', userId)
          .single()

        if (!error && state) {
          setUserState(state as UserState)
        }
      } catch (error) {
        console.error('Error fetching user state:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserState()
  }, [userId, supabase])

  if (loading || !userState) {
    return null
  }

  // Don't show banner for active users
  if (userState.active) {
    return null
  }

  const getBannerContent = () => {
    if (userState.expiration) {
      // Trial period
      const expirationDate = new Date(userState.expiration)
      const daysLeft = Math.ceil((expirationDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      
      return {
        icon: <Clock className="h-4 w-4" />,
        title: 'Período de Teste Ativo',
        description: `Você tem ${daysLeft} dia${daysLeft !== 1 ? 's' : ''} restante${daysLeft !== 1 ? 's' : ''} no período de teste gratuito. Aproveite para criar orçamentos!`,
        action: 'Ativar Assinatura',
        actionUrl: '/pricing',
        variant: 'default' as const
      }
    } else {
      // Inactive account
      return {
        icon: <AlertTriangle className="h-4 w-4" />,
        title: 'Conta Gratuita',
        description: 'Sua conta está ativa com funcionalidades gratuitas. Ative o premium para recursos avançados como exportar PDF e histórico completo.',
        action: 'Ver Planos Premium',
        actionUrl: '/pricing',
        variant: 'default' as const
      }
    }
  }

  const content = getBannerContent()

  return (
    <Alert className="mb-4 border-l-4 border-l-yellow-500 bg-yellow-50">
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <div className="text-yellow-600 mt-0.5">
            {content.icon}
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-yellow-800 mb-1">
              {content.title}
            </h4>
            <AlertDescription className="text-yellow-700 mb-3">
              {content.description}
            </AlertDescription>
            <div className="flex space-x-2">
              <Button
                size="sm"
                onClick={() => router.push(content.actionUrl)}
                className="bg-yellow-600 hover:bg-yellow-700 text-white"
              >
                {content.action}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => router.push('/dashboard')}
                className="border-yellow-300 text-yellow-700 hover:bg-yellow-100"
              >
                Ver Dashboard
              </Button>
            </div>
          </div>
        </div>
        {onClose && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </Alert>
  )
}
