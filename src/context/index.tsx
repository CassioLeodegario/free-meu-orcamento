'use client'
import { v4 } from "uuid";
import { createContext, useContext, useEffect, useState, useMemo } from "react";
import { OrcamentoData, OrcamentoItem } from "@/types/database";
import { User, Session } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/client';

type Item = {
  id: string;
  count?: number;
  item?: string;
  value?: string;
  unit?: string;
}

interface PersonalDataProps {
  clientName: string
  clientEmail: string
  clientPhone: string
  clientCpfCnpj: string
  clientAddress: string
  name: string
  email: string
  phone: string
  cpfCnpj: string
  address: string
  expires: string | Date | null,
  discount: string,
  obs: string
}

interface AppContextType {
  items: Item[]
  setItems: (items: Item[]) => void
  form: PersonalDataProps
  setForm: (form: PersonalDataProps | ((prev: PersonalDataProps) => PersonalDataProps)) => void
  currentOrcamento: OrcamentoData | null
  setCurrentOrcamento: (orcamento: OrcamentoData | null) => void
  populateFormFromOrcamento: (orcamento: OrcamentoData) => void
  clearForm: () => void
  // Authentication
  user: User | null
  session: Session | null
  loading: boolean
  signOut: () => Promise<void>
}

const AppContext = createContext<AppContextType>({} as AppContextType);

export function AppWrapper({ children }: {
  children: React.ReactNode
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [form, setForm] = useState<PersonalDataProps>({} as PersonalDataProps)
  const [currentOrcamento, setCurrentOrcamento] = useState<OrcamentoData | null>(null)
  
  // Authentication state
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    setItems([{ id: v4() }])
  }, []);

  // Authentication effect
  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const populateFormFromOrcamento = useMemo(() => (orcamento: OrcamentoData) => {
    console.log('populateFormFromOrcamento called with:', orcamento);
    console.log('Items in orcamento:', orcamento.itens);
    
    // Create the form data object
    const formData = {
      clientName: orcamento.cliente.nome,
      clientEmail: orcamento.cliente.email,
      clientPhone: orcamento.cliente.telefone,
      clientCpfCnpj: orcamento.cliente.cpfCnpj,
      clientAddress: orcamento.cliente.endereco,
      name: orcamento.emissor.nome,
      email: orcamento.emissor.email,
      phone: orcamento.emissor.telefone,
      cpfCnpj: orcamento.emissor.cpfCnpj,
      address: orcamento.emissor.endereco,
      expires: orcamento.dataValidade ? new Date(orcamento.dataValidade) : null,
      discount: orcamento.desconto?.toString() || '0',
      obs: orcamento.observacoes || ''
    };
    
    console.log('Form data to be set:', formData);
    
    // Populate form with orçamento data
    setForm(formData);

    // Populate items
    const formItems: Item[] = orcamento.itens?.map(item => ({
      id: v4(),
      count: item.quantidade,
      item: item.produto,
      value: item.precoUnitario.toString(),
      unit: item.unidadeMedida
    })) || [];
    
    console.log('Form items to be set:', formItems);

    setItems(formItems);
    setCurrentOrcamento(orcamento);
  }, []);

  const clearForm = useMemo(() => () => {
    setForm({} as PersonalDataProps);
    setItems([{ id: v4() }]);
    setCurrentOrcamento(null);
  }, []);

  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    items, 
    setItems, 
    form, 
    setForm, 
    currentOrcamento, 
    setCurrentOrcamento,
    populateFormFromOrcamento,
    clearForm,
    // Authentication
    user,
    session,
    loading,
    signOut
  }), [items, form, currentOrcamento, populateFormFromOrcamento, clearForm, user, session, loading, signOut]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
