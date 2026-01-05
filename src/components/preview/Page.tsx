'use client'
import React from 'react'
import styles from './A4View.module.scss'
import { useAppContext } from '@/context';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import useInputPrice from '@/lib/use-price';


type Item = {
  id: string;
  count?: number;
  item?: string;
  value?: string;
  unit?: string;
}

type Props = {
  number: number;
}

export default function Page({ number }: Props) {
  const { form, items } = useAppContext();
  const { moneyFormatter } = useInputPrice(() => { });

  const getCalculatedValue = (item: Item) => {

    if (item?.value) {
      const floatValue = convertValue(item.value)

      return moneyFormatter.format(floatValue * (item.count || 0))
    }
    return 0.0
  }

  const convertValue = (value: any) => {
    if (value) {
      return parseFloat(value.replace('R$ ', '')
      .replace('.', '')
      .replace(',', '.'))
    }
    return 0.0
  }

  const getItemsSum = () => {
    return items
      .map((item: Item) => item.count || 0)
      .reduce((acc: number, c: string | number): number => acc + +c, 0)
  }

  const getSubTotal = () => {
    return items
      .map((item: Item) => +(item.count || 0) * convertValue(item.value))
      .reduce((acc: number, c: string | number): number => acc + +c, 0.0)
  }

  const getTotal = () => {
    return getSubTotal() - convertValue(form.discount)
  }

  const getItems = () => {
    const begin = number * 10 - 10
    const end = number * 10
    return items.slice(begin, end).map((v: Item) => (
      <TableRow key={v.id} className='h-10 p-0'>
        <TableCell>{v.item}</TableCell>
        <TableCell>{`${v.count || ''}  ${v.unit || ''}`}</TableCell>
        <TableCell>{v.value}</TableCell>
        <td>R$ {getCalculatedValue(v)}</td>
      </TableRow>
    ))
  }

  return (
    <div className={styles.page}>
      <div className='border border-gray-300 p-4 mb-3'>
        <div className='grid grid-cols-2'>
          <section>
            {form.logoImg
              ? <img src={form.logoImg} alt="logo" />
              : <img src="https://via.placeholder.com/150" alt="logo" />
            }
          </section>
          <section className='text-end'>
            <h1> Orçamento</h1>
          </section>
        </div>
        <div className='flex'>
          <section className='w-full'>

            <div className=''>
              <strong>
                {form.name}
              </strong>
            </div>
            <div className=''>
              <span>
                {form.phone}
              </span>
            </div>
            <div className=''>
              <span>
                {form.email}
              </span>
            </div>
            <div className=''>
              <span>
                {form.cpfCnpj}
              </span>
            </div>
            <div className=''>
              <span>
                {form.address}
              </span>
            </div>
          </section>
          <section className='w-[250px] text-end'>
            <div className='flex justify-between'>
              <strong>
                Número
              </strong>
              <span>
                #1234
              </span>
            </div>
            <div className='flex justify-between'>
              <strong>
                Data
              </strong>
              <span>
                12/12/2021
              </span>
            </div>
            <div className='flex justify-between'>
              <strong>
                Vencimento
              </strong>
              <span>
                {form.expires ? (
                  form.expires instanceof Date 
                    ? new Intl.DateTimeFormat('pt-BR').format(form.expires)
                    : new Intl.DateTimeFormat('pt-BR').format(new Date(form.expires))
                ) : 'N/A'}
              </span>
            </div>
          </section>
        </div>
      </div>
      <div className='h-[450px] border border-gray-300'>
        <Table className='table-fixed'>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[300px]">Item</TableHead>
              <TableHead>Quantidade</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Sub Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {getItems()}
          </TableBody>
        </Table>
      </div>
      <div className='flex flex-col border border-gray-300 mb-4 mt-4 p-4'>
        <strong>
          Observações
        </strong>
        <p>
          {form.obs}
        </p>
      </div>
      <div className="flex flex-col border items-end border-gray-300 mb-4 mt-4 p-4 ">
        <section className='w-[185px] flex flex-col'>
          <span className='flex justify-between'>
            <strong>Quantidade de Itens</strong>
            <label>{getItemsSum()}</label>
          </span>
          <span className='flex justify-between'>
            <strong>Sub Total</strong>
            <label>{moneyFormatter.format(getSubTotal())}</label>
          </span>
          <span className='flex justify-between'>
            <strong>Desconto</strong>
            <label>{form.discount}</label>
          </span>

          <span className='flex justify-between'>
            <strong>Total</strong>
            <label>{moneyFormatter.format(getTotal())}</label>
          </span>
        </section>
      </div>

    </div>
  )
}