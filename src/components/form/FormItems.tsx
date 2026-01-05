'use client'
import React, { use } from 'react'
import { Card, CardFooter, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { LucidePlus } from 'lucide-react'
import Item from './Item'
import { v4 } from "uuid";
import { useAppContext } from '@/context'

type Props = {
  isViewMode?: boolean;
}

type Item = {
  id: string;
  count?: number;
  item?: string;
  value?: string;
  unit?: string;
}

export default function FormItems({ isViewMode = false }: Props) {
  const { items, setItems } = useAppContext();

  const handleAddItem = () => {
    if (!isViewMode) {
      setItems([...items, { id: v4() }])
      console.log(items)
    }
  }

  const handleRemoveItem = (id: string) => {
    if (isViewMode || items.length === 1) return;
    const newItems = items.filter((item: Item) => item.id !== id)
    setItems(newItems)
  }

  return (
    <div className='mt-4 w-full'>
      <Card className='border-none shadow-none'>
        <CardHeader>
          <CardTitle>Itens</CardTitle>
        </CardHeader>
      </Card>

      <div className='px-5'>
        {items?.map((item: Item, index: any) => (
          <Item 
            removeItem={handleRemoveItem} 
            key={item.id} 
            item={item} 
            isViewMode={isViewMode}
          />
        ))}
      </div>

      {!isViewMode && (
        <Card className='border-none shadow-none w-full'>
          <CardFooter className='w-full'>
            <Button name="addItem" className='w-full' onClick={handleAddItem}>
              <LucidePlus />
              Adicionar Item
            </Button>
          </CardFooter>
        </Card>
      )}

    </div>
  )
}