'use client';

import { useEffect, useId, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { HomeSectionLink } from './home-section-link';

export function SiteNavigation({ links }) {
  const id = useId();
  const menu = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 960px)');
    const list = menu.current;
    function syncLayout() {
      if (narrow.matches) list.setAttribute('popover', 'auto');
      else list.removeAttribute('popover');
    }
    syncLayout();
    narrow.addEventListener('change', syncLayout);
    return () => narrow.removeEventListener('change', syncLayout);
  }, []);

  function closeAfterSelection(event) {
    if (event.target.closest('a') && menu.current.hasAttribute('popover')) menu.current.hidePopover?.();
  }

  return (
    <nav className="site-navigation" aria-label="Main navigation">
      <button className="site-menu-toggle" type="button" popoverTarget={id} aria-controls={id}>
        <span className="site-menu-icon" aria-hidden="true" /> Menu
      </button>
      <ul className="site-menu" id={id} popover="auto" ref={menu} onClick={closeAfterSelection}>
        {links.map(([label, url]) => (
          <li key={url}>{url.startsWith('/#')
            ? <HomeSectionLink href={url}>{label}</HomeSectionLink>
            : <a href={url} aria-current={pathname === url ? 'page' : undefined}>{label}</a>}
          </li>
        ))}
      </ul>
    </nav>
  );
}
