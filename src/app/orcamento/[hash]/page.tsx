'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Orcamento } from '@/types/database'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import PublicOrcamentoView from '@/components/PublicOrcamentoView'

export default function PublicOrcamentoPage() {
  const params = useParams()
  const hash = params.hash as string
  const [orcamento, setOrcamento] = useState<Orcamento | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (hash) {
      fetchOrcamento(hash)
    }
  }, [hash])

  const fetchOrcamento = async (hash: string) => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('orcamentos')
        .select('*')
        .eq('hash', hash)
        .single()

      if (error) {
        console.error('Error fetching orcamento:', error)
        setError('Orçamento não encontrado')
        return
      }

      setOrcamento(data)
    } catch (error) {
      console.error('Error in fetchOrcamento:', error)
      setError('Erro ao carregar orçamento')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-500 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-400 mx-auto"></div>
          <p className="mt-4 text-slate-200">Carregando...</p>
        </div>
      </div>
    )
  }

  if (error || !orcamento) {
    return (
      <div className="min-h-screen bg-slate-500 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Orçamento não encontrado</h1>
          <p className="text-slate-200 mb-6">{error || 'O link pode estar inválido ou expirado'}</p>
          <Link href="/">
            <Button>Voltar ao início</Button>
          </Link>
        </div>
      </div>
    )
  }

  return <PublicOrcamentoView orcamento={orcamento} />
}
