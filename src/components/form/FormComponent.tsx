import React from 'react'
import EmissorData from './EmissorData'
import CustomerData from './CustomerData'
import FormItems from './FormItems'
import PremiumCTA from '../PremiumCTA'
import { Label } from '../ui/label'
import { Textarea } from '../ui/textarea'
import { Card, CardContent, CardFooter } from '../ui/card'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import useFormHandler from '@/lib/form-handler'
import useInputPrice from '@/lib/use-price'
import DatePicker from '../ui/date-picker'
import { useAppContext } from '@/context'
import { useSearchParams } from 'next/navigation'

type Props = {
  onPrint(): void;
  isViewMode?: boolean;
  isSaving?: boolean;
}

export default function FormComponent({ onPrint, isViewMode = false, isSaving = false }: Props) {
  const { handleInputChange } = useFormHandler();
  const { handlePriceChange } = useInputPrice(handleInputChange);
  const { form, setForm, currentOrcamento, clearForm, user } = useAppContext();
  const searchParams = useSearchParams();



  const setDate = (date: Date) => {
    if (!isViewMode) {
      setForm((prevState: any) => { return { ...prevState, expires: date } });
    }
  }

  const getValidDate = (dateValue: string | Date | null | undefined): Date | undefined => {
    if (!dateValue) {
      return undefined;
    }
    
    // If it's already a Date object, return it
    if (dateValue instanceof Date) {
      return isNaN(dateValue.getTime()) ? undefined : dateValue;
    }
    
    // If it's a string, check if it's empty after trimming
    if (typeof dateValue === 'string') {
      if (dateValue.trim() === '') {
        return undefined;
      }
      
      try {
        const date = new Date(dateValue);
        return isNaN(date.getTime()) ? undefined : date;
      } catch (error) {
        return undefined;
      }
    }
    
    return undefined;
  };

  const validDate = getValidDate(form.expires);

  const getPageTitle = () => {
    const mode = searchParams.get('mode');
    if (mode === 'view') return 'Visualizar Orçamento';
    if (mode === 'edit') return 'Editar Orçamento';
    if (mode === 'duplicate') return 'Novo Orçamento (Baseado em Existente)';
    return 'Novo Orçamento';
  }

  const getPageDescription = () => {
    const mode = searchParams.get('mode');
    if (mode === 'view') return 'Visualize os detalhes do orçamento selecionado';
    if (mode === 'edit') return 'Edite os detalhes do orçamento selecionado';
    if (mode === 'duplicate') return 'Crie um novo orçamento baseado em um existente';
    return 'Crie seus orçamentos de forma simples e rápida, sem anúncios para te incomodar';
  }

  const getButtonText = () => {
    if (isViewMode) return 'Editar Orçamento';
    if (currentOrcamento) return 'Atualizar/Imprimir';
    if (user) return 'Gerar e Salvar Orçamento';
    return 'Gerar Orçamento';
  }

  return (
    <div className='flex flex-col w-full items-center h-full overflow-y-auto p-4'>
      <section className='flex flex-col justify-center items-center mt-5'>
        <h1 className='text-4xl'>{getPageTitle()}</h1>
        <p>{getPageDescription()}</p>
        {(isViewMode || currentOrcamento) && (
          <div className="mt-4 flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => {
                window.location.href = '/orcamentos';
              }}
            >
              Voltar aos Orçamentos
            </Button>
            <Button 
              variant="outline" 
              onClick={() => {
                clearForm();
                window.history.pushState({}, '', '/');
                window.location.reload();
              }}
            >
              Novo Orçamento
            </Button>
          </div>
        )}
      </section>

      {/* Premium CTA for free users */}
      {!user && !isViewMode && (
        <div className="w-full max-w-2xl mt-6">
          <PremiumCTA />
        </div>
      )}

      <EmissorData isViewMode={isViewMode} />

      <CustomerData isViewMode={isViewMode} />

      <FormItems isViewMode={isViewMode} />

      {/* Premium CTA for free users */}
      {!user && !isViewMode && (
        <div className="w-full max-w-2xl mt-6">
          <PremiumCTA />
        </div>
      )}

      <Card className='border-none shadow-none mt-10 w-full'>
        <CardContent>
          <div className="grid grid-cols-1 gap-6">
            <div className="grid gap-2">
              <Label htmlFor="obs">Observações (max 250)</Label>
              <Textarea
                id="obs"
                name="obs"
                placeholder="Observações adicionais"
                maxLength={250}
                onChange={handleInputChange}
                disabled={isViewMode}
                value={form.obs || ''}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="grid gap-2">
                <Label htmlFor="discount">Desconto em R$</Label>
                <Input
                  id="discount"
                  name="discount"
                  type="text"
                  placeholder=""
                  onChange={handlePriceChange}
                  disabled={isViewMode}
                  value={form.discount || ''}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="expiracy">Validade</Label>
                {isViewMode ? (
                  <div className="p-2 border rounded bg-gray-50">
                    {form.expires ? (
                      form.expires instanceof Date 
                        ? form.expires.toLocaleDateString('pt-BR')
                        : form.expires
                    ) : 'N/A'}
                  </div>
                ) : (
                  <DatePicker 
                    className="w-full" 
                    date={validDate} 
                    setDate={setDate}
                    disabled={isViewMode}
                  />
                )}
              </div>
            </div>

            <section>
              <p>
                <strong>Meu Orçamento </strong>
                é um projeto independente. Ajude a mante-lo funcionando faça uma doação para:
                <strong>
                  pix@meuorcamento.com
                </strong>
              </p>
            </section>
          </div>
        </CardContent>
        <CardFooter>
          {isViewMode ? (
            <Button 
              name="edit" 
              className='w-full' 
              onClick={() => {
                // Switch to edit mode
                const url = new URL(window.location.href);
                url.searchParams.set('mode', 'edit');
                window.history.pushState({}, '', url.toString());
                window.location.reload();
              }}
            >
              Editar Orçamento
            </Button>
          ) : (
            <Button 
              name="save" 
              className='w-full' 
              onClick={onPrint}
              disabled={isSaving}
            >
              {isSaving ? 'Salvando...' : getButtonText()}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}