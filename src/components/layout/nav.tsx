'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Nav = () => {
  const pathname = usePathname();

  const links = [
    { name: 'Threads', href: '/threads' },
    { name: 'Projects', href: '/projects' },
    { name: 'Tools', href: '/tools' },
  ];

  return (
    <nav className='navbar navbar-expand-lg navbar-dark bg-dark justify-content-center'>
      <ul className='navbar-nav gap-3 flex-row'>
        {links.map((link) => (
          <li key={link.name} className='nav-item'>
            <Link
              href={link.href}
              className={`nav-link ${pathname === link.href ? 'active' : ''}`}
            >
              <span>{link.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Nav;
