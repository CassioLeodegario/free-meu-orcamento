import { ChangeEvent, useReducer } from "react";

const moneyFormatter = Intl.NumberFormat("pt-BR", {
  currency: "BRL",
  currencyDisplay: "symbol",
  currencySign: "standard",
  style: "currency",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function useInputPrice(callbackFunction: (evt: ChangeEvent<HTMLInputElement>) => void) {
  
  const [value, setValue] = useReducer((_: any, next: string) => {
    const digits = next?.replace(/\D/g, "");
    return moneyFormatter.format(Number(digits) / 100);
  }, "");

  function handlePriceChange(evt: ChangeEvent<HTMLInputElement>) {
    setValue(evt.target.value);
    const digits = evt.target.value?.replace(/\D/g, "");
    evt.target.value = moneyFormatter.format(Number(digits) / 100);
    callbackFunction(evt);
  }

  return { value, handlePriceChange, moneyFormatter }
}