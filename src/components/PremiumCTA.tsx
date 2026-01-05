'use client'
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Crown, X } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

export default function PremiumCTA() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200 dark:border-blue-800">
      <CardContent className="p-4 relative">
        <button
          onClick={() => setIsVisible(false)}
          className="absolute top-2 right-2 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
        
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <Crown className="w-6 h-6 text-yellow-500" />
          </div>
          
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
              Gostando desta ferramenta?
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
              Torne-se um usuário Premium para salvar todos os seus orçamentos, acompanhar o status e acessar seu histórico a qualquer momento.
            </p>
            
            <Link href="/pricing">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                Atualizar para Premium
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
