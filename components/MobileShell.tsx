'use client';

import { ReactNode } from 'react';
import { BottomNav } from '@/components/BottomNav';

export function MobileShell({ children, withNav = true }: { children: ReactNode; withNav?: boolean }) {
  return (
    <main>
      <div className="mobile-shell">{children}</div>
      {withNav ? <BottomNav /> : null}
    </main>
  );
}
