'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Nav = () => {
  const pathname = usePathname();

  const links = [
    { name: 'Threads', href: '/threads', dropdown: [] },
    { name: 'Projects', href: '/projects', dropdown: [] },
    {
      name: 'Tools',
      href: '',
      dropdown: [
        {
          name: 'Fabric Calculator',
          href: '/fabric-calculator',
        },
        {
          name: 'Floss Use Calculator',
          href: '/floss-calculator',
        },
      ],
    },
  ];

  return (
    <nav className='navbar navbar-expand-md navbar-dark bg-dark px-4'>
      <Link href='/' className='navbar-brand fw-semibold'>
        Thread Stash
      </Link>
      <ul className='navbar-nav nav-underline gap-3 flex-row ms-auto'>
        {links.map((link) =>
          link.dropdown.length > 0 ? (
            <li key={link.name} className='nav-item dropdown'>
              <a
                className={`nav-link dropdown-toggle ${pathname.includes('calculator') ? 'active' : ''}`}
                href='#'
                role='button'
                data-bs-toggle='dropdown'
                aria-expanded='false'
              >
                {link.name}
              </a>
              <ul className='dropdown-menu dropdown-menu-end'>
                {link.dropdown.map((item, index) => (
                  <li key={`submenu-${index}`}>
                    <Link href={item.href} className='dropdown-item'>
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ) : (
            <li key={link.name} className='nav-item'>
              <Link
                href={link.href}
                className={`nav-link ${pathname === link.href ? 'active' : ''}`}
              >
                {link.name}
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
};

export default Nav;
