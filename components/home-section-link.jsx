'use client';

import { usePathname } from 'next/navigation';

export function HomeSectionLink({ href, children, className }) {
  const pathname = usePathname();
  return <a href={pathname === '/' ? href.slice(1) : href} className={className}>{children}</a>;
}
