'use client'
import React, { useCallback } from 'react'
import A4View from './A4View';

type Props = {}

export default function PreviewComponent({}: Props) {
  const handlePreviewClick = useCallback(() => {
    // Optional: Add any preview-specific interactions here
  }, []);

  return (
    <div className='
      flex
      justify-center
      items-center
      w-full 
      h-full 
      bg-slate-500
      overflow-hidden
      p-4'>
      <div 
        className="w-full h-full flex flex-col items-center justify-center -mt-16"
        onClick={handlePreviewClick}
      >
        <A4View />
      </div>
    </div>
  )
}