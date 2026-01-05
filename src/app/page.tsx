'use client'
import FormComponent from "@/components/form/FormComponent";
import PreviewComponent from "@/components/preview/PreviewComponent";
import PrintableComponent from "@/components/printable/PrintableComponent";
import { useAppContext } from "@/context";
import { useSearchParams } from "next/navigation";
import { useRef, useEffect, useState } from "react";
import { useReactToPrint } from 'react-to-print'
import { createClient } from '@/utils/supabase/client'
import { Orcamento } from '@/types/database'
import PublicOrcamentoView from '@/components/PublicOrcamentoView'

export default function Home() {
  const { form, setForm, setCurrentOrcamento, populateFormFromOrcamento } = useAppContext();
  const componentRef = useRef(null)
  const searchParams = useSearchParams()
  const supabase = createClient()
  const [currentOrcamento, setCurrentOrcamentoState] = useState<Orcamento | null>(null)
  
  // Get the current mode from URL parameters
  const currentMode = searchParams.get('mode')
  const isViewMode = currentMode === 'view'
  const isEditMode = currentMode === 'edit'
  
  const print = useReactToPrint({
    content: () => componentRef.current,
  })

  // Handle URL parameters for editing/viewing orcamentos
  useEffect(() => {
    const mode = searchParams.get('mode')
    const orcamentoId = searchParams.get('orcamentoId')
    
    if (mode && orcamentoId) {
      loadOrcamento(orcamentoId, mode)
    }
  }, [searchParams])

  const loadOrcamento = async (orcamentoId: string, mode: string) => {
    try {
      console.log('Loading orcamento:', orcamentoId, 'mode:', mode)
      
      const { data, error } = await supabase
        .from('orcamentos')
        .select('*')
        .eq('id', orcamentoId)
        .single()

      if (error) {
        console.error('Error loading orcamento:', error)
        return
      }

      if (data) {
        console.log('Loaded orcamento:', data)
        // Access the orcamento field from the data
        const orcamentoData = (data as any).orcamento
        if (orcamentoData) {
          if (mode === 'view') {
            // For view mode, set the full orcamento data
            setCurrentOrcamentoState(data as Orcamento)
          } else {
            // For edit mode, populate the form
            populateFormFromOrcamento(orcamentoData)
            setCurrentOrcamento(orcamentoData)
          }
        }
      }
    } catch (error) {
      console.error('Error in loadOrcamento:', error)
    }
  }

  const saveUserData = async () => {
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: form.email,
          name: form.name,
          phone: form.phone,
          userAgent: window.navigator.userAgent
        }),
      })
      const data = await response.json()
      console.log(data)
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const handlePrint = () => {
    saveUserData();
    print()
  }

  // If in view mode and we have an orcamento, show the public view
  if (isViewMode && currentOrcamento) {
    return (
      <div className="w-screen h-screen">
        <PublicOrcamentoView orcamento={currentOrcamento} />
      </div>
    )
  }

  // Otherwise show the normal form + preview layout
  return (
    <div className="
              w-screen 
              h-screen 
              grid grid-cols-1 md:grid-cols-2 ms">
      <FormComponent onPrint={handlePrint} isViewMode={isViewMode} />
      <PreviewComponent />
      <div hidden>
        <PrintableComponent ref={componentRef} />
      </div>
    </div >
  );
}
