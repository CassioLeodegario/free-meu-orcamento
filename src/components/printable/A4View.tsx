'use client'
import React, { useEffect, useState } from 'react'
import styles from '@/components/preview/A4View.module.scss'
import { useAppContext } from '@/context'
import { LucideArrowLeft, LucideArrowRight } from 'lucide-react'
import Page from '../preview/Page'
import PageV0 from '../preview/PageV0'

type Props = {}

function A4View({ }: Props, ref: any) {
  const { items } = useAppContext();
  const [pageList, setPageList] = useState(1)
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    setPageList(Math.ceil(items.length / 12))
  }, [items])

  const previousPage = () => {
    if (currentPage == 0) return;
    setCurrentPage(currentPage - 1)
  }


  const nextPage = () => {
    if (pageList - 1 == currentPage) return;
    setCurrentPage(currentPage + 1)
  }

  return (
    <div>
      <div className="flex items-center justify-center mb-5">
        <span className='flex row gap-5 text-white'>
          <button onClick={previousPage}><LucideArrowLeft size={30}/></button>
          <span className='text-3xl mr-1'>
            {currentPage + 1} / {pageList}
          </span>
          <button onClick={nextPage}><LucideArrowRight size={30} /></button>
        </span>
      </div>
      <div className={styles.pdfWrapper}>
        <div className={styles.pdfRefWrapper} ref={ref}>
          {Array.from({ length: pageList }).map((_, k) => (
            <PageV0 key={k} number={k+1} pageQuantity={pageList} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default React.forwardRef(A4View)