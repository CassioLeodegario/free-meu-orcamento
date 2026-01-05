import React from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { useAppContext } from '@/context'
import useFormHandler from '@/lib/form-handler'

type Props = {
  isViewMode?: boolean;
}

export default function CustomerData({ isViewMode = false }: Props) {
  const { form } = useAppContext();
  const { handleInputChange } = useFormHandler();

  return (

    <Card className='w-full border-none shadow-none'>
      <CardHeader>
        <CardTitle>Dados do Cliente</CardTitle>
        <CardDescription>Informe aqui os dados do cliente</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="grid gap-2">
            <Label htmlFor="name">Nome/Razão Social</Label>
            <Input
              id="clientName"
              type="text"
              maxLength={55}
              placeholder="Informe o nome do cliente"
              name="clientName"
              onChange={handleInputChange}
              disabled={isViewMode}
              value={form.clientName || ''}
            />
          </div>
          <div className="hidden md:grid md:gap-2">

          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="clientEmail"
              maxLength={55}
              type="text"
              placeholder="Informe o email do cliente"
              name="clientEmail"
              onChange={handleInputChange}
              disabled={isViewMode}
              value={form.clientEmail || ''}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone">Telefone</Label>
            <Input
              id="clientPhone"
              type="text"
              placeholder="Informe o telefone do cliente"
              name="clientPhone"
              value={form.clientPhone || ''}
              onChange={handleInputChange}
              disabled={isViewMode}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="document">CPF/CNPJ</Label>
            <Input
              id="clientCpfCnpj"
              type="text"
              placeholder="Informe o CPF ou CNPJ do cliente"
              name="clientCpfCnpj"
              value={form.clientCpfCnpj || ''}
              onChange={handleInputChange}
              disabled={isViewMode}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="address">Endereço</Label>
            <Input
              id="clientAddress"
              type="text"
              placeholder="Informe o endereço do cliente"
              name="clientAddress"
              maxLength={200}
              onChange={handleInputChange}
              disabled={isViewMode}
              value={form.clientAddress || ''}
            />
          </div>
        </div>
      </CardContent>
    </Card>

  )
}