import { Suspense, useState } from 'react';
import type { ReactNode } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

import { RouteFallback, SkipLink } from '@/components/common/Feedback';
import { AppSidebar } from '@/components/navigation/AppSidebar';
import { AppTopbar } from '@/components/navigation/AppTopbar';
import { MobileNav } from '@/components/navigation/MobileNav';
import { useAuth } from '@/features/auth/AuthContext';

export interface AppLayoutProps {
  /** Rendered instead of the route's `<Outlet />` (used by the not-found shell). */
  children?: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps = {}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    void signOut().then(() => navigate('/login', { replace: true }));
  };

  return (
    <div className="min-h-dvh bg-void">
      <SkipLink />
      <AppSidebar />

      {/* Offsets mirror the sidebar widths: 76px icon rail, 256px labelled rail. */}
      <div className="md:pl-[76px] lg:pl-64">
        <AppTopbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onSignOut={handleSignOut}
          displayName={user?.profile.displayName ?? user?.username ?? 'Learner'}
          email={user?.email ?? ''}
        />

        <main
          id="main-content"
          className="mx-auto w-full max-w-[1440px] px-4 pb-20 pt-5 md:px-6 lg:px-8"
        >
          <Suspense fallback={<RouteFallback />}>{children ?? <Outlet />}</Suspense>
        </main>
      </div>

      <MobileNav
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        onSignOut={handleSignOut}
        userLabel={user?.email ?? ''}
      />
    </div>
  );
}
