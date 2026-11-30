import { LayoutDashboard, Compass, KanbanSquare, BarChart3, Settings, Sparkles } from 'lucide-react';
import type { NavItem } from '@/lib/mock-data';

export const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/app', icon: LayoutDashboard },
  { label: 'Job Discovery', href: '/app/jobs', icon: Compass, badge: '12' },
  { label: 'Application Tracker', href: '/app/tracker', icon: KanbanSquare, badge: '8' },
  { label: 'Analytics', href: '/app/analytics', icon: BarChart3 },
  { label: 'Settings', href: '/app/settings', icon: Settings },
];

export const mobileNavItems: NavItem[] = [
  { label: 'Home', href: '/app', icon: LayoutDashboard },
  { label: 'Jobs', href: '/app/jobs', icon: Compass },
  { label: 'Tracker', href: '/app/tracker', icon: KanbanSquare },
  { label: 'AI', href: '/app/ai-studio', icon: Sparkles },
  { label: 'Settings', href: '/app/settings', icon: Settings },
];
