'use client'
import React, { useEffect, useState, useCallback, useMemo, useRef, useContext } from 'react'
import styles from '@/components/preview/A4View.module.scss'
import Page from './Page'
import { useAppContext } from '@/context'
import { LucideArrowLeft, LucideArrowRight } from 'lucide-react'
import PageV0 from './PageV0'

// Create a context for public orçamento viewing
const PublicOrcamentoContext = React.createContext<any>(null)

type Props = {}

const ITEMS_PER_PAGE = 10;

export default function A4View({ }: Props) {
  // Try to use public context first, fall back to app context
  const publicContext = useContext(PublicOrcamentoContext)
  const appContext = useAppContext()
  
  // Use whichever context is available
  const context = publicContext || appContext
  const { items } = context
  
  const [currentPage, setCurrentPage] = useState(0);
  const prevItemsLengthRef = useRef(items?.length || 0);

  // Memoize pageList calculation to prevent unnecessary recalculations
  const pageList = useMemo(() => {
    return Math.ceil((items?.length || 0) / ITEMS_PER_PAGE);
  }, [items?.length]);

  // Only reset current page when items length actually changes
  useEffect(() => {
    if (prevItemsLengthRef.current !== (items?.length || 0)) {
      setCurrentPage(0);
      prevItemsLengthRef.current = items?.length || 0;
    }
  }, [items?.length]);

  const previousPage = useCallback(() => {
    setCurrentPage(prev => {
      if (prev === 0) return prev;
      return prev - 1;
    });
  }, []);

  const nextPage = useCallback(() => {
    setCurrentPage(prev => {
      const maxPage = pageList - 1;
      if (prev >= maxPage) return prev;
      return prev + 1;
    });
  }, [pageList]);

  // If no items, show empty state
  if (!items || items.length === 0) {
    return (
      <div className="bg-white p-6 rounded w-full h-full text-center">
        <p className="text-gray-500">Nenhum item encontrado</p>
      </div>
    )
  }

  return (
    <div className='md:scale-[45%] lg:scale-[70%] origin-top mt-20'>
      <div className="flex items-center justify-center mb-5">
        <span className='flex items-center gap-3 lg:gap-4 text-white'>
          <button 
            onClick={previousPage} 
            className={`p-2 rounded transition-all ${
              currentPage === 0 
                ? 'text-gray-400 cursor-not-allowed opacity-50' 
                : 'text-white hover:bg-white/10 hover:scale-105 active:scale-95'
            }`}
            disabled={currentPage === 0}
            aria-label="Página anterior"
          >
            <LucideArrowLeft size={20} className="lg:w-6 lg:h-6"/>
          </button>
          <span className='text-lg lg:text-2xl font-medium'>
            {currentPage + 1} / {pageList}
          </span>
          <button 
            onClick={nextPage} 
            className={`p-2 rounded transition-all ${
              currentPage === pageList - 1 
                ? 'text-gray-400 cursor-not-allowed opacity-50' 
                : 'text-white hover:bg-white/10 hover:scale-105 active:scale-95'
            }`}
            disabled={currentPage === pageList - 1}
            aria-label="Próxima página"
          >
            <LucideArrowRight size={20} className="lg:w-6 lg:h-6"/>
          </button>
        </span>
      </div>
      
      <div className={styles.pdfWrapper}>
        <div className={styles.pdfRefWrapper}>
          {Array.from({ length: pageList }).map((_, k) => (
            (k === currentPage && <PageV0 key={k} number={k+1} pageQuantity={pageList} context={context} />)
          ))}
        </div>
      </div>
    </div>
  )
}

// Export the context for use in other components
export { PublicOrcamentoContext }