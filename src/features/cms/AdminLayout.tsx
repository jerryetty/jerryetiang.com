import React, { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  UserCheck,
  Briefcase,
  Layers,
  Image as ImageIcon,
  ShoppingBag,
  FolderTree,
  Receipt,
  Mail,
  Compass,
  Users,
  Settings,
  History,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../lib/auth/AuthContext';
import { Permission } from '../../types';
import { Breadcrumb } from '../../components/ui/Breadcrumb';
import { Button, IconButton } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { StatusBadge } from '../../components/ui/Badge';

interface NavEntry {
  label: string;
  to: string;
  permission: Permission;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_NAV: NavEntry[] = [
  { label: 'Overview', to: '/admin/dashboard', permission: 'pages.read', icon: LayoutDashboard },
  { label: 'Pages', to: '/admin/pages', permission: 'pages.read', icon: FileText },
  { label: 'Profile', to: '/admin/profile', permission: 'pages.write', icon: UserCheck },
  { label: 'Work', to: '/admin/work', permission: 'projects.manage', icon: Briefcase },
  { label: 'Services', to: '/admin/services', permission: 'services.manage', icon: Layers },
  { label: 'Media', to: '/admin/media', permission: 'media.manage', icon: ImageIcon },
  { label: 'Products', to: '/admin/shop/products', permission: 'products.manage', icon: ShoppingBag },
  { label: 'Categories', to: '/admin/shop/categories', permission: 'products.manage', icon: FolderTree },
  { label: 'Orders', to: '/admin/shop/orders', permission: 'orders.read', icon: Receipt },
  { label: 'Enquiries', to: '/admin/enquiries', permission: 'enquiries.read', icon: Mail },
  { label: 'Navigation', to: '/admin/navigation', permission: 'navigation.manage', icon: Compass },
  { label: 'Users & Roles', to: '/admin/users', permission: 'users.manage', icon: Users },
  { label: 'Settings', to: '/admin/settings', permission: 'settings.manage', icon: Settings },
  { label: 'Audit Log', to: '/admin/audit', permission: 'audit.read', icon: History },
];

export const AdminLayout: React.FC = () => {
  const { session, hasPermission, logout, sessionWarning, extendSession } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  if (!session) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  // Allow store managers with no pages.read to still see Overview fallback or first permitted route
  const permittedNav = ADMIN_NAV.filter(
    (item) =>
      hasPermission(item.permission) ||
      (item.to === '/admin/dashboard' && session.user.role === 'store_manager')
  );

  const segments = location.pathname.replace(/^\/admin\/?/, '').split('/').filter(Boolean);
  const breadcrumbItems = [
    { label: 'CMS', href: '/admin/dashboard' },
    ...segments.map((seg, idx) => ({
      label: seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' '),
      href: idx < segments.length - 1 ? `/admin/${segments.slice(0, idx + 1).join('/')}` : undefined,
    })),
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-900 text-slate-100">
      <div>
        <div className="px-5 py-5 border-b border-slate-800">
          <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
            Dr. Jerry R. Etiang
          </p>
          <p className="text-xs text-slate-400 mt-0.5">Custom CMS Workspace</p>
        </div>

        <nav aria-label="CMS navigation" className="px-3 py-4 space-y-1">
          {permittedNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-4 space-y-3">
        <div>
          <p className="text-xs font-medium text-white truncate">{session.user.name}</p>
          <p className="text-[11px] text-slate-400 capitalize mt-0.5">
            Role: {session.user.role.replace('_', ' ')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/" className="flex-1">
            <Button variant="outline" size="sm" className="w-full bg-slate-800 border-slate-700 text-slate-100 hover:bg-slate-700">
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Public Site
            </Button>
          </Link>
          <IconButton
            label="Sign out"
            onClick={logout}
            className="text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Persistent Desktop Sidebar (260px) */}
      <aside className="hidden lg:block w-[260px] shrink-0 border-r border-slate-200 sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-slate-950/50" onClick={() => setMobileNavOpen(false)}>
          <div className="w-[260px] h-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end bg-slate-900 px-3 pt-3">
              <IconButton
                label="Close CMS navigation"
                onClick={() => setMobileNavOpen(false)}
                className="text-slate-300 hover:bg-slate-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </IconButton>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <IconButton
              label="Open CMS menu"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </IconButton>
            <Breadcrumb items={breadcrumbItems} />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <StatusBadge
              label={session.user.role.replace('_', ' ')}
              tone="info"
              icon="none"
            />
          </div>
        </header>

        {sessionWarning && (
          <div className="px-6 pt-4">
            <Alert
              tone="warning"
              title="Session expiring soon"
              description="Your authenticated CMS session will expire in under 5 minutes."
              action={
                <Button size="sm" onClick={extendSession}>
                  Extend Session
                </Button>
              }
            />
          </div>
        )}

        <main className="flex-1 p-6 max-w-6xl w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export const RequirePermission: React.FC<{ permission: Permission; children: React.ReactNode }> = ({
  permission,
  children,
}) => {
  const { hasPermission, session } = useAuth();
  if (!hasPermission(permission)) {
    return (
      <Alert
        tone="error"
        title="Insufficient permissions"
        description={`Your current role (${session?.user.role.replace('_', ' ')}) does not grant the "${permission}" permission required for this module.`}
      />
    );
  }
  return <>{children}</>;
};
