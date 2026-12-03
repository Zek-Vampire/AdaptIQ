import { Menu, Settings, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { Logo } from '@/components/common/Logo';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/Button';
import { Dropdown } from '@/components/ui/Dropdown';
import { Tooltip } from '@/components/ui/Tooltip';
import { initials } from '@/lib/utils';
import { isMockApi } from '@/services';

export interface AppTopbarProps {
  onOpenMobileNav: () => void;
  onSignOut: () => void;
  displayName: string;
  email: string;
}

export function AppTopbar({ onOpenMobileNav, onSignOut, displayName, email }: AppTopbarProps) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-scrim-strong px-4 backdrop-blur-md md:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        {/* Wrapper owns the display utility: a `hidden` class on the button
            would lose to its base `inline-flex`. */}
        <span className="md:hidden">
          <IconButton label="Open navigation" variant="secondary" onClick={onOpenMobileNav}>
            <Menu aria-hidden="true" className="size-4" />
          </IconButton>
        </span>
        <span className="md:hidden">
          <Logo variant="icon" size="sm" />
        </span>
        <span className="hidden text-sm text-muted md:block">
          {isMockApi ? 'Local development environment' : 'Connected to ADAPTIQ API'}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {isMockApi ? (
          <Tooltip content="Fixtures from src/services/mock. No backend is connected.">
            {/* Wrapper owns the display utility: a `hidden` class on Badge
                would lose to its base `inline-flex`. */}
            <span className="hidden sm:inline-flex">
              <Badge variant="outline" dot>
                Sample data
              </Badge>
            </span>
          </Tooltip>
        ) : null}

        <Dropdown
          triggerLabel="Account menu"
          trigger={
            <span className="flex items-center gap-2 pl-1">
              <span className="flex size-8 items-center justify-center rounded-full border border-line-strong bg-surface-raised text-xs font-semibold text-ice">
                {initials(displayName)}
              </span>
              <span className="hidden max-w-32 truncate text-sm text-ice lg:block">{displayName}</span>
            </span>
          }
          header={
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ice">{displayName}</p>
              <p className="truncate text-xs text-muted">{email}</p>
            </div>
          }
          items={[
            { id: 'profile', label: 'Profile', icon: <User className="size-4" />, onSelect: () => navigate('/profile') },
            { id: 'settings', label: 'Settings', icon: <Settings className="size-4" />, onSelect: () => navigate('/settings') },
            { id: 'signout', label: 'Sign out', onSelect: onSignOut, danger: true },
          ]}
        />
      </div>
    </header>
  );
}
