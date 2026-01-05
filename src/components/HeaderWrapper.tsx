'use client'

import { usePathname } from 'next/navigation';
import Header from './Header';

export default function HeaderWrapper() {
  const pathname = usePathname();
  const hideHeader = pathname === '/pricing';

  if (hideHeader) {
    return null;
  }

  return <Header />;
}
