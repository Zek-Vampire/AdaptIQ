import { BarChart3, BookOpen, Code2, LayoutDashboard, Layers, Network, Settings, Sparkles, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  /** Short description used in the mobile drawer and icon-only tooltips. */
  description: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * Authenticated navigation.
 *
 * Mirrors the primary navigation in Documents/02_UI_Rulebook.docx, limited to the
 * routes that exist in Phase 1. Mastery lives inside Analytics and skill detail,
 * and the AI Assistant is deliberately absent until its backend and guardrails
 * exist — no navigation item should lead to a screen that does nothing.
 */
export const navGroups: NavGroup[] = [
  {
    label: 'Learn',
    items: [
      { to: '/dashboard', label: 'Dashboard', description: 'Your current focus', icon: LayoutDashboard },
      { to: '/learning-paths', label: 'Learning Paths', description: 'Ordered concepts', icon: BookOpen },
      { to: '/skills', label: 'Skills', description: 'Browse the catalogue', icon: Layers },
      { to: '/skill-graph', label: 'Skill Graph', description: 'Prerequisites map', icon: Network },
    ],
  },
  {
    label: 'Practice',
    items: [
      { to: '/coding-lab', label: 'Coding Lab', description: 'Solve and submit', icon: Code2 },
      { to: '/recommendations', label: 'Recommendations', description: 'What to do next', icon: Sparkles },
    ],
  },
  {
    label: 'Insight',
    items: [{ to: '/analytics', label: 'Analytics', description: 'Progress and mastery', icon: BarChart3 }],
  },
];

export const secondaryNav: NavItem[] = [
  { to: '/profile', label: 'Profile', description: 'Your learner record', icon: User },
  { to: '/settings', label: 'Settings', description: 'Preferences', icon: Settings },
];
