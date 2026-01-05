'use client'

import { Orcamento } from '@/types/database'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Printer } from 'lucide-react'
import Link from 'next/link'
import { useReactToPrint } from 'react-to-print'
import { useRef } from 'react'
import PreviewComponent from '@/components/preview/PreviewComponent'
import { PublicOrcamentoContext } from '@/components/preview/A4View'

// Wrapper component that provides the context data
function PublicOrcamentoWrapper({ orcamento }: { orcamento: Orcamento }) {
  // Transform orcamento data to match the expected context format
  const contextValue = {
    form: {
      name: orcamento.orcamento.emissor.nome,
      email: orcamento.orcamento.emissor.email,
      phone: orcamento.orcamento.emissor.telefone,
      cpfCnpj: orcamento.orcamento.emissor.cpfCnpj,
      address: orcamento.orcamento.emissor.endereco,
      logoImg: orcamento.orcamento.emissor.logoUrl,
      clientName: orcamento.orcamento.cliente.nome,
      clientPhone: orcamento.orcamento.cliente.telefone,
      clientEmail: orcamento.orcamento.cliente.email,
      clientCpfCnpj: orcamento.orcamento.cliente.cpfCnpj,
      clientAddress: orcamento.orcamento.cliente.endereco,
      expires: orcamento.orcamento.dataValidade,
      discount: orcamento.orcamento.desconto,
      obs: orcamento.orcamento.observacoes,
      dataEmissao: orcamento.orcamento.dataEmissao,
      orcamentoNumber: orcamento.orcamento.numero,
    },
    items: orcamento.orcamento.itens.map(item => ({
      id: item.id,
      item: item.produto,
      count: item.quantidade,
      unit: item.unidadeMedida,
      value: item.precoUnitario.toString(),
    })),
  }

  return (
    <PublicOrcamentoContext.Provider value={contextValue}>
      <PreviewComponent />
    </PublicOrcamentoContext.Provider>
  )
}

export default function PublicOrcamentoView({ orcamento }: { orcamento: Orcamento }) {
  const printRef = useRef<HTMLDivElement>(null)

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
  })

  return (
    <div className="min-h-screen bg-slate-500">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Orçamento #{orcamento.orcamento.numero || 'N/A'}</h1>
            <p className="text-slate-200">Visualização</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" />
              Imprimir
            </Button>
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
          </div>
        </div>

        {/* Orçamento Content using PreviewComponent */}
        <div ref={printRef} className="w-full h-full">
          <PublicOrcamentoWrapper orcamento={orcamento} />
        </div>
      </div>
    </div>
  )
}

