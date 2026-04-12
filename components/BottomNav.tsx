'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/contexts/I18nContext';

export function BottomNav() {
  const path = usePathname();
  const { t } = useI18n();

  const links = [
    { href: '/dashboard', label: t('dashboard') },
    { href: '/weekly-plan', label: t('weeklyPlan') },
    { href: '/profile', label: t('profile') },
    { href: '/settings', label: t('settings') }
  ];

  return (
    <nav className="bottom-nav">
      {links.map((link) => (
        <Link key={link.href} href={link.href} className={path === link.href ? 'active' : ''}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
