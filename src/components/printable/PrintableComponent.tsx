'use client'
import React from 'react'
import A4View from './A4View';

type Props = {}

function PrintableComponent({}: Props, ref: any) {

  return (
    <div className='
      flex
      justify-center
      items-center
      w-full 
      h-full 
      bg-slate-500
      md:h-screen 
      zoom-out-100'>
      <A4View ref={ref}/>
    </div>
  )
}

export default React.forwardRef(PrintableComponent);