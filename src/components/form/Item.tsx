'use client'

import { Card, CardContent } from '../ui/card'
import { Label } from '../ui/label'
import { Input } from '../ui/input'
import { LucideTrash2 } from 'lucide-react'
import { Combobox } from '../ComboBox'
import { useAppContext } from '@/context'
import { ChangeEvent, useReducer } from 'react'
import useInputPrice from '@/lib/use-price'

type Item = {
  id: string;
  count?: number;
  item?: string;
  value?: string;
  unit?: string;

  [key: string]: any;
}

type Props = {
  item: Item;
  removeItem: (id: string) => void;
  isViewMode?: boolean;
}

const unities = [
  {
    value: 'mt',
    label: 'Metros',
  },
  {
    value: 'kg',
    label: 'Quilogramas',
  },
  {
    value: 'l',
    label: 'Litros',
  },
];

export default function Item({ removeItem, item, isViewMode = false }: Props) {
  const { items, setItems } = useAppContext();
  
  const handleItemInputChange = (evt: ChangeEvent<HTMLInputElement>) => {
    if (!isViewMode) {
      // get the name from the input and set the value to the item
      item[evt?.target?.name as keyof Item] = evt?.target?.value
      const newItems = items.map((i: Item) => i.id === item.id ? item : i)
      setItems(newItems)
    }
  }

  const { value, handlePriceChange } = useInputPrice(handleItemInputChange); 

  const setSelectedValue = (value: string) => {
    if (!isViewMode) {
      item.unit = value
      const newItems = items.map((i: Item) => i.id === item.id ? item : i)
      setItems(newItems)
    }
  }

  

  return (
    <Card className='mb-5 relative'>
      {!isViewMode && (
        <div className='absolute right-5 top-3'>
          <LucideTrash2
            onClick={() => { removeItem(item.id) }}
            size={18}
            className='hover:cursor-pointer hover:text-red-700' />
        </div>
      )}
      <CardContent className='mt-5'>
        <div className="grid grid-cols-1 gap-6">
          <div className="grid gap-2">
            <Label htmlFor="name">Nome do Produto ou Serviço</Label>
            <Input
              id="item"
              name="item"
              maxLength={55}
              onChange={event => handleItemInputChange(event)}
              value={item.item || ''}
              type="text"
              placeholder="Informe o nome do produto/serviço"
              disabled={isViewMode} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="grid gap-2">
              <Label htmlFor="unity">Unidade de Medida</Label>
              <Combobox 
                className="w-full" 
                data={unities}
                setSelectedValue={setSelectedValue}
                defaultLabel="Selecione..."
                disabled={isViewMode}
                selectedValue={item.unit} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="count">Quantidade</Label>
              <Input
                onChange={event => handleItemInputChange(event)}
                id="count"
                name="count"
                value={item.count || ''}
                type="number"
                maxLength={9}
                placeholder="Informe a quantidade"
                disabled={isViewMode} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="value">Preço por Unidade</Label>
              <Input
                onChange={event => handlePriceChange(event)}
                id="value"
                name="value"
                value={value || ''}
                type="text"
                maxLength={15}
                placeholder="Informe o preço"
                disabled={isViewMode} />
            </div>
          </div>

        </div>
      </CardContent>
    </Card>
  )
}