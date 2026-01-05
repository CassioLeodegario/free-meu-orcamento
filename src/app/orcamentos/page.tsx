"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { User } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Plus, Search, Filter, Share2, Copy, Check } from 'lucide-react'
import Link from 'next/link'
import { Orcamento } from '@/types/database'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { generateOrcamentoHash, getPublicOrcamentoUrl } from '@/lib/utils'

export default function OrcamentosPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [orcamentos, setOrcamentos] = useState<Orcamento[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [copiedHash, setCopiedHash] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        
        if (!user) {
          router.push('/login')
          return
        }

        setUser(user)
        // Fetch orcamentos for the user
        await fetchOrcamentos(user.id)
      } catch (error) {
        console.error('Error checking user:', error)
      } finally {
        setLoading(false)
      }
    }

    checkUser()
  }, [supabase, router])

  const fetchOrcamentos = async (userId: string) => {
    try {
      console.log('Fetching orcamentos for user:', userId)
      const { data, error } = await supabase
        .from('orcamentos')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching orcamentos:', error)
        return
      }

      console.log('Fetched orcamentos:', data)
      console.log('Number of orcamentos:', data?.length || 0)
      setOrcamentos(data || [])
    } catch (error) {
      console.error('Error in fetchOrcamentos:', error)
    }
  }

  const generateShareLink = async (orcamentoId: string) => {
    try {
      // Check if orcamento already has a hash
      const currentOrcamento = orcamentos.find(o => o.id === orcamentoId)
      if (!currentOrcamento) return

      let hash = currentOrcamento.hash
      
      // If no hash exists, generate one and save to database
      if (!hash) {
        hash = generateOrcamentoHash()
        
        const { error } = await (supabase
          .from('orcamentos')
          .update({ hash })
          .eq('id', orcamentoId) as any)

        if (error) {
          console.error('Error updating hash:', error)
          return
        }

        // Update local state
        setOrcamentos(prev => prev.map(orc => 
          orc.id === orcamentoId ? { ...orc, hash } : orc
        ))
      }

      // Generate the public URL
      const publicUrl = getPublicOrcamentoUrl(hash)
      
      // Copy to clipboard
      await navigator.clipboard.writeText(publicUrl)
      
      // Show copied feedback
      setCopiedHash(hash)
      setTimeout(() => setCopiedHash(null), 2000)
      
      console.log('Share link copied:', publicUrl)
    } catch (error) {
      console.error('Error generating share link:', error)
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0)
  }

  const filteredOrcamentos = orcamentos.filter(orc => 
    orc.orcamento.cliente.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    orc.orcamento.numero?.toString().includes(searchTerm)
  )

  console.log('Original orcamentos:', orcamentos)
  console.log('Filtered orcamentos:', filteredOrcamentos)
  console.log('Search term:', searchTerm)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Meus Orçamentos</h1>
            <p className="text-gray-600">Gerencie seus orçamentos</p>
          </div>
          <Link href="/">
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Novo Orçamento
            </Button>
          </Link>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar orçamentos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <Button variant="outline">
                <Filter className="w-4 h-4 mr-2" />
                Filtros
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Orçamentos List */}
        {filteredOrcamentos.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <FileText className="w-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm ? 'Nenhum orçamento encontrado para a busca' : 'Nenhum orçamento encontrado'}
                </h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm ? 'Tente ajustar os termos de busca' : 'Comece criando seu primeiro orçamento'}
                </p>
                {!searchTerm && (
                  <Link href="/">
                    <Button className="bg-green-600 hover:bg-green-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Criar Primeiro Orçamento
                    </Button>
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Número</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Data Emissão</TableHead>
                    <TableHead>Validade</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrcamentos.map((orc) => (
                    <TableRow key={orc.id}>
                      <TableCell className="font-medium">
                        #{orc.orcamento.numero || 'N/A'}
                      </TableCell>
                      <TableCell>{orc.orcamento.cliente.nome}</TableCell>
                      <TableCell>{formatDate(orc.orcamento?.dataEmissao || '')}</TableCell>
                      <TableCell>{formatDate(orc.orcamento?.dataValidade || '')}</TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(orc.orcamento?.total || 0)}
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-yellow-500 text-white">
                          {orc.orcamento.status || 'Pendente'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Link href={`/?mode=view&orcamentoId=${orc.id}`}>
                            <Button variant="outline" size="sm">
                              Visualizar
                            </Button>
                          </Link>
                          <Link href={`/?mode=edit&orcamentoId=${orc.id}`}>
                            <Button variant="outline" size="sm">
                              Editar
                            </Button>
                          </Link>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => generateShareLink(orc.id)}
                            disabled={copiedHash === orc.hash}
                          >
                            {copiedHash === orc.hash ? (
                              <Check className="w-4 h-4 text-green-500" />
                            ) : (
                              <Share2 className="w-4 h-4 text-blue-500" />
                            )}
                          </Button>
                        </div>
                        {copiedHash === orc.hash && (
                          <div className="mt-2 text-green-500 text-sm text-center">
                            Link copiado!
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
