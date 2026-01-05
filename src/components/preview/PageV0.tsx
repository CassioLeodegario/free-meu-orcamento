import { useAppContext } from '@/context';
import useInputPrice from '@/lib/use-price';
import React from 'react'

type Item = {
  id: string;
  count?: number;
  item?: string;
  value?: string;
  unit?: string;
}

type Props = {
  number: number;
  pageQuantity: number;
}

export default function PageV0({ number, pageQuantity }: Props) {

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
      <tr key={v.id} className="border-b h-[33px] max-h-[33px] p-0">
        <td className="py-1 overflow-hidden text-nowrap text-ellipsis">{v.item}</td>
        <td className="py-1 text-right overflow-hidden text-nowrap text-ellipsis">{`${v.count || ''}  ${v.unit || ''}`}</td>
        <td className="py-1 text-right overflow-hidden text-nowrap text-ellipsis">{v.value}</td>
        <td className="py-1 text-right overflow-hidden text-nowrap text-ellipsis">{v.value && getCalculatedValue(v)}</td>
      </tr>
    ))
  }


  return (
    <div className="bg-white p-6 rounded w-full h-full">
      <fieldset className="mb-3 border rounded-lg p-3 ">
        <div className="flex items-start justify-between h-[184px] max-h-[184px]">
          <div className="flex flex-col">
            <div className="flex flex-row items-center mb-1">
              {form.logoImg
                && <img src={form.logoImg} alt="logo" width={100} height={100} />
              }
              <div className=''>
                <h1 className="text-xl font-bold max-w-[605px]">{form.name}</h1>
              </div>
            </div>
            <div className="grid gap-0  ">

              <div className="flex flex-col text-gray-500 text-sm">
                <span>{form.email}</span>
                <span>{form.phone}</span>
                <span>{form.cpfCnpj}</span>
                <span className='break-words max-w-[550px]'>{form.address}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col text-right min-w-[200px]">
            <h2 className="text-lg text-gray-500">Orçamento #123456</h2>
            <span className="text-gray-500">Data: {new Intl.DateTimeFormat('pt-BR').format(new Date())}</span>
            <span className="text-gray-500">Vencimento: {form.expires ? (
              form.expires instanceof Date 
                ? new Intl.DateTimeFormat('pt-BR').format(form.expires)
                : new Intl.DateTimeFormat('pt-BR').format(new Date(form.expires))
            ) : 'N/A'}</span>
          </div>
        </div>
      </fieldset>
      <fieldset className="mb-3 border rounded-lg p-3">
        <div className='flex flex-col h-[154px]'>
          <h2 className="text-lg font-bold mb-0 p-0">Dados do Cliente</h2>
          <span>{form.clientName}</span>
          <span>{form.clientPhone}</span>
          <span>{form.clientEmail}</span>
          <span>{form.clientCpfCnpj}</span>
          <span className="break-words max-w-[750px]">{form.clientAddress}</span>
        </div>
      </fieldset>
      <fieldset className="mb-3 border rounded-lg p-3 h-[390px]">
        <table className="w-full table-fixed ">
          <thead >
            <tr className="border-b">
              <th className="py-1 text-left  w-32">Item</th>
              <th className="py-1 px-1 text-right  w-9">Quantidade</th>
              <th className="py-1 px-1 text-right  w-12">Preço Unitário</th>
              <th className="py-1 px-1 text-right  w-12">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {getItems()}
          </tbody>
        </table>
      </fieldset>
      <fieldset className="mb-3 border rounded-lg px-3 py-1">
        <div className="flex flex-col text-right h-[110px]">
          <span className="text-base font-bold mb-1 mt-2">Subtotal: {moneyFormatter.format(getSubTotal())}</span>
          <span className="text-base font-bold mb-1">Desconto: {form.discount || 0}</span>
          <span className="text-2xl font-bold p-0">Total: {moneyFormatter.format(getTotal())}</span>
        </div>
      </fieldset>
      <div className='h-[130px]'>
        {form.obs && (
          <fieldset className="mb-3 border rounded-lg p-2 h-full">
            <div>
              <h2 className="text-lg font-bold p-0">Observações</h2>
              <p className="text-gray-500 break-words max-w-[760px]">
                {form.obs}
              </p>
            </div>
          </fieldset>
        )}
      </div>
      <div className="mt-6 text-right">
        <p>Page {number} of {pageQuantity || 1}</p>
      </div>
    </div>
  )
}