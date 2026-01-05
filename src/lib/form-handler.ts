import { useAppContext } from "@/context";
import { ChangeEvent } from "react";
import { cnpjMask, cpfMask, phoneNumberMask } from "./cpfCnpjHelper";

export default function useFormHandler() {
  const { form, setForm } = useAppContext();

  const handleInputChange = (evt: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (evt?.target?.name === 'cpfCnpj' || evt?.target?.name === 'clientCpfCnpj') {
      if (evt?.target?.value?.replace(/\D/g, '').length <= 11) {
        setForm((prevState: any) => { return { ...prevState, [evt.target.name]: cpfMask(evt?.target?.value) } })
      } else {
        setForm((prevState: any) => { return { ...prevState, [evt.target.name]: cnpjMask(evt?.target?.value) } })
      }
    } else if (evt?.target?.name === 'clientPhone' || evt?.target?.name === 'phone') {
      setForm((prevState: any) => { return { ...prevState, [evt.target.name]: phoneNumberMask(evt?.target?.value) } })
    }else {
      setForm((prevState: any) => { return { ...prevState, [evt.target.name]: evt?.target.value } })
    }
  }

  return { handleInputChange }
}