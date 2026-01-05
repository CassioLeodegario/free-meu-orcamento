import React, { ChangeEvent, useContext, useRef } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/card'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import useFormHandler from '@/lib/form-handler'
import { useAppContext } from '@/context'
import { Button } from '../ui/button'

type Props = {
  isViewMode?: boolean;
}

export default function EmissorData({ isViewMode = false }: Props) {
  const { form, setForm } = useAppContext();
  const { handleInputChange } = useFormHandler();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onImageChange = (event: any) => {
    if (!isViewMode && event.target.files && event.target.files[0]) {
      let reader = new FileReader();
      reader.onload = (e) => {
        setForm((prevState: any) => { return { ...prevState, logoImg: e?.target?.result } });
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  }

  const handleFileRemove = () => {
    if (!isViewMode) {
      setForm((prevState: any) => { return { ...prevState, logoImg: '' } });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  return (

    <Card className='w-full border-none shadow-none'>
      <CardHeader>
        <CardTitle>Dados do Emissor</CardTitle>
        <CardDescription>Informe aqui seus dados</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="grid gap-2">
            <Label htmlFor="name">Nome/Razão Social</Label>
            <Input
              id="name"
              name="name"
              type="text"
              maxLength={55}
              placeholder="Informe o nome do emissor"
              onChange={handleInputChange}
              disabled={isViewMode}
              value={form.name || ''}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="logo">Logomarca</Label>
            <div className='flex flex-row'>
              <Input
                id="logo"
                ref={fileInputRef}
                onChange={onImageChange}
                type="file"
                placeholder=""
                accept="image/png, image/jpeg"
                disabled={isViewMode}
              />
              {!isViewMode && (
                <Button name="removeImg" className='ml-5' onClick={handleFileRemove}>Remover</Button>
              )}
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="text"
              maxLength={55}
              placeholder="Informe o email do emissor"
              name="email"
              onChange={handleInputChange}
              disabled={isViewMode}
              value={form.email || ''}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone">Telefone</Label>
            <Input
              id="phone"
              type="text"
              placeholder="Informe o telefone do emissor"
              name="phone"
              value={form.phone || ''}
              onChange={handleInputChange}
              disabled={isViewMode}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="document">CPF/CNPJ</Label>
            <Input
              id="document"
              name="cpfCnpj"
              type="text"
              placeholder="Informe o CPF ou CNPJ do emissor"
              value={form.cpfCnpj || ''}
              onChange={handleInputChange}
              disabled={isViewMode}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="address">Endereço</Label>
            <Input
              id="address"
              type="text"
              placeholder="Informe o endereço do emissor"
              name="address"
              maxLength={83}
              onChange={handleInputChange}
              disabled={isViewMode}
              value={form.address || ''}
            />
          </div>
        </div>
      </CardContent>
    </Card>

  )
}