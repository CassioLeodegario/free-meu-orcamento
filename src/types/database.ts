// Database types for Supabase
export interface Database {
  public: {
    Tables: {
      user_state: {
        Row: {
          id: number
          created_at: string
          active: boolean
          expiration: string | null
          user_id: string
          stripe_customer_id: string | null
        }
        Insert: {
          id?: number
          created_at?: string
          active: boolean
          expiration?: string | null
          user_id: string
          stripe_customer_id?: string | null
        }
        Update: {
          id?: number
          created_at?: string
          active?: boolean
          expiration?: string | null
          user_id?: string
          stripe_customer_id?: string | null
        }
      }
      orcamentos: {
        Row: {
          id: string
          created_at: string
          orcamento: OrcamentoData
          user_id: string
          hash: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          orcamento: OrcamentoData
          user_id: string
          hash?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          orcamento?: OrcamentoData
          user_id?: string
          hash?: string | null
        }
      }
    }
  }
}

// Orçamento data structure
export interface OrcamentoItem {
  id: string
  produto: string
  unidadeMedida: string
  quantidade: number
  precoUnitario: number
  subtotal: number
}

export interface OrcamentoData {
  id?: string
  numero?: number
  status?: 'pendente' | 'pago' | 'cancelado' | 'executado' | 'expirado'
  dataEmissao?: string
  dataValidade?: string
  emissor: {
    nome: string
    email: string
    cpfCnpj: string
    telefone: string
    endereco: string
    logoUrl?: string
  }
  cliente: {
    nome: string
    email: string
    cpfCnpj: string
    telefone: string
    endereco: string
  }
  itens: OrcamentoItem[]
  observacoes?: string
  desconto?: number
  subtotal?: number
  total?: number
}

export interface Orcamento {
  id: string
  created_at: string
  orcamento: OrcamentoData
  user_id: string
  hash: string | null
}
