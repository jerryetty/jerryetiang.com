import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../../lib/api/client';
import { useAuth } from '../../lib/auth/AuthContext';
import { DashboardSummary } from '../../types';
import { SeoHead } from '../../components/layout/SeoHead';
import { Card } from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';

export const AdminDashboardPage: React.FC = () => {
  const { hasPermission, session } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (hasPermission('pages.read')) {
      apiClient.admin
        .getDashboard()
        .then((res) => {
          if (active) setSummary(res);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      setLoading(false);
    }
    return () => {
      active = false;
    };
  }, [hasPermission]);

  if (loading) {
    return <Skeleton className="h-48 w-full rounded-lg" />;
  }

  return (
    <div className="space-y-8">
      <SeoHead title="CMS Dashboard — Dr. Jerry R. Etiang" description="CMS overview." noindex />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">CMS Overview</h1>
          <p className="text-sm text-slate-600 mt-1">
            Signed in as {session?.user.name} ({session?.user.role.replace('_', ' ')}).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {hasPermission('pages.write') && (
            <Link to="/admin/pages">
              <Button size="sm">Manage Pages</Button>
            </Link>
          )}
          {hasPermission('products.manage') && (
            <Link to="/admin/shop/products">
              <Button size="sm" variant="outline">
                Manage Products
              </Button>
            </Link>
          )}
        </div>
      </div>

      {!summary ? (
        <Alert
          tone="info"
          title="Role-scoped workspace active"
          description="Use the left navigation to access your permitted Commerce and Media operations."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Pages', value: summary.counts.pages, sub: `${summary.counts.published_pages} published`, to: '/admin/pages', ok: hasPermission('pages.read') },
              { label: 'Projects', value: summary.counts.projects, sub: 'Portfolio entries', to: '/admin/work', ok: hasPermission('projects.manage') },
              { label: 'Services', value: summary.counts.services, sub: 'Advisory scopes', to: '/admin/services', ok: hasPermission('services.manage') },
              { label: 'Products', value: summary.counts.products, sub: 'Shop catalogue', to: '/admin/shop/products', ok: hasPermission('products.manage') },
              { label: 'Orders', value: summary.counts.orders, sub: 'Commerce log', to: '/admin/shop/orders', ok: hasPermission('orders.read') },
              { label: 'Enquiries', value: summary.counts.enquiries, sub: `${summary.counts.new_enquiries} new`, to: '/admin/enquiries', ok: hasPermission('enquiries.read') },
            ].map((stat) => (
              <Card key={stat.label} padding="sm" className="flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                  <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">{stat.value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{stat.sub}</p>
                </div>
                {stat.ok && (
                  <Link to={stat.to} className="mt-3 text-xs font-medium text-blue-700 hover:underline">
                    Open →
                  </Link>
                )}
              </Card>
            ))}
          </div>

          <Card>
            <h2 className="text-base font-semibold text-slate-900 mb-4">Recent Operational Activity</h2>
            <ul className="divide-y divide-slate-100">
              {summary.recent_activity.map((ev) => (
                <li key={ev.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  <div>
                    <span className="font-medium text-slate-900">{ev.summary}</span>
                    <span className="text-slate-500"> · {ev.actor_name}</span>
                  </div>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {new Date(ev.created_at).toLocaleString('en-GB')}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  );
};
