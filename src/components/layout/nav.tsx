'use client';

import { faCircleDot } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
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
        { name: 'Fabric Calculator', href: '/fabric-calculator' },
        { name: 'Floss Use Calculator', href: '/floss-calculator' },
      ],
    },
  ];

  return (
    <nav className='navbar navbar-expand-md navbar-dark bg-dark'>
      <div className='container-fluid px-4'>
        <Link className='navbar-brand fw-bold d-flex align-items-center gap-2' href='/'>
          <FontAwesomeIcon icon={faCircleDot} style={{ color: '#dfb0ff' }} />
          Thread Stash
        </Link>

        <div className='d-flex align-items-center gap-3 ms-auto'>
          <ul className='navbar-nav nav-underline gap-3 flex-row'>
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

          <Link
            href='/threads'
            className='btn btn-sm text-white'
            style={{
              border: '1px solid rgba(255,255,255,0.25)',
              borderRadius: '6px',
              fontSize: '0.8rem',
              letterSpacing: '0.04em',
            }}
          >
            + Add Thread
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Nav;
